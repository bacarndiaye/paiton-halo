import contextlib
import functools
import hashlib
import os
from unittest import mock
import torch
from vllm.logger import init_logger
from vllm.model_executor.models import muse_glimmer as _stock
from vllm.model_executor.models.utils import _merge_multimodal_embeddings
from vllm.multimodal import MULTIMODAL_REGISTRY
from vllm.utils.torch_utils import _encode_layer_name
from . import attention, drafter, exact_tail, linear, native, native_attention, sampler, step, tail, tree, vision
logger = init_logger('vllm.paiton_glimmer')
EMBED = 'model.language_model.embed_tokens'

def _chain(*its):
    for it in its:
        yield from it

class PaitonGlimmerAttention(_stock.MuseGlimmerAttention):

    def __init__(self, config, cache_config=None, quant_config=None, prefix=''):
        with mock.patch.object(_stock, 'Attention', functools.partial(_stock.Attention, attn_backend=attention.PaitonGlimmerAttnBackend)):
            sliding = config.layer_types[_stock.extract_layer_index(prefix)] == 'sliding_attention'
            super().__init__(config, attention.layer_cache_config(cache_config, sliding), quant_config, prefix)
        attention.setup_layer(self.attn, config, self.use_rope)
        attention.op()
        self.qkv_rows = self.q_size + 2 * self.kv_size
        self.merged = linear.merge_rows(self.qkv_proj, self.output_gate_proj)

    def forward(self, positions, hidden_states):
        codes = positions if tree.enabled() else None
        if self.merged:
            return self.attend(self.qkv_proj.quant_method.apply(self.qkv_proj, hidden_states), codes)
        return self.attend_split(self.qkv_proj(hidden_states)[0], self.output_gate_proj(hidden_states)[0], codes)

    def attend(self, y, codes):
        return self.attend_split(y[:, :self.qkv_rows], y[:, self.qkv_rows:], codes)

    def attend_split(self, qkv, gate, codes):
        out = torch.empty((qkv.shape[0], self.q_size), dtype=qkv.dtype, device=qkv.device)
        torch.ops.vllm.paiton_glimmer_attention(qkv, gate, codes, out, _encode_layer_name(self.attn.layer_name))
        output, _ = self.o_proj(out)
        return output

    def attend_fused(self, y, codes):
        m, o = (y.shape[0], self.o_proj)
        rows = torch.empty((m, self.q_size), dtype=torch.uint8, device=y.device)
        scale = torch.empty((native.scale_len(m, self.q_size),), dtype=torch.float32, device=y.device)
        torch.ops.vllm.paiton_glimmer_attention_quant(y[:, :self.qkv_rows], y[:, self.qkv_rows:], codes, rows, scale, _encode_layer_name(self.attn.layer_name))
        return o.quant_method.apply_rows(o, rows, scale)

class PaitonGlimmerModel(_stock.MuseGlimmerModel):

    def __init__(self, *, vllm_config, prefix=''):
        super().__init__(vllm_config=vllm_config, prefix=prefix)
        if self.start_layer != 0 or self.end_layer != len(self.layers):
            raise NotImplementedError('paiton_glimmer fused layer: one pipeline stage only')
        for x in self.layers:
            q = [m.quant_method for m in (x.self_attn.qkv_proj, x.mlp.gate_up_proj, x.mlp.down_proj, x.self_attn.o_proj)]
            if not (isinstance(x.self_attn, PaitonGlimmerAttention) and x.self_attn.merged and all((isinstance(m, linear.PaitonGlimmerLinearMethod) for m in q)) and ([m.rotated for m in q] in ([True, True, False, False], [True, True, True, False]))):
                raise ValueError('paiton_glimmer fused layer: needs native attention and native linears, with rotated q|k|v|gate and gate|up and a plain o_proj')
            norms = (x.input_layernorm, x.post_attention_layernorm, x.pre_feedforward_layernorm, x.post_feedforward_layernorm)
            if [n.weight_offset for n in norms] != [1] * 4:
                raise ValueError('paiton_glimmer fused layer: layer norms without the + 1 weight offset')
            for n in norms:
                n.weight.data = n.weight.data.float()
        if self.norm.weight_offset:
            raise ValueError('paiton_glimmer fused layer: final norm with a weight offset')
        self.norm.weight.data = self.norm.weight.data.float()
        self.pg_tail = tail.setup(self) if tail.enabled() else None
        self.pg_embed = int8_embedding()
        if self.pg_embed:
            if vllm_config.speculative_config is not None and (not drafter.enabled()):
                raise ValueError("PAITON_GLIMMER_EMBED=int8: not with vLLM's own drafter (PAITON_GLIMMER_DRAFTER=native)")
            if self.embed_norm.eps != self.layers[0].input_layernorm.eps:
                raise ValueError('PAITON_GLIMMER_EMBED=int8: embed_norm and input_layernorm with different eps')
            shape = self.embed_tokens.weight.shape
            del self.embed_tokens
            self.pg_embed_codes = torch.nn.Parameter(torch.empty(shape, dtype=torch.int8), requires_grad=False)
            self.pg_embed_scale = torch.nn.Parameter(torch.empty(shape[0], dtype=torch.float32), requires_grad=False)

    def embed_input_ids(self, input_ids):
        if not self.pg_embed:
            return super().embed_input_ids(input_ids)
        rows = self.pg_embed_codes[input_ids].float() * self.pg_embed_scale[input_ids][:, None]
        return self.embed_norm(rows).to(torch.bfloat16)

    def forward(self, input_ids: torch.Tensor | None, positions: torch.Tensor, intermediate_tensors=None, inputs_embeds: torch.Tensor | None=None):
        codes = positions if tree.enabled() else None
        layers = list(self.layers)
        qkv, first = (layers[0].self_attn.qkv_proj, layers[0].input_layernorm)
        mm = getattr(self, 'pg_mm', None)
        if self.pg_embed and inputs_embeds is None:
            res, y = qkv.quant_method.apply_embed(qkv, input_ids, self.pg_embed_codes, self.pg_embed_scale, first)
        elif self.pg_embed and mm is not None and (input_ids is not None):
            res, y = qkv.quant_method.apply_embed_mixed(qkv, input_ids, self.pg_embed_codes, self.pg_embed_scale, first, inputs_embeds, mm[:input_ids.shape[0]])
        else:
            res = inputs_embeds if inputs_embeds is not None else self.embed_input_ids(input_ids)
            y = qkv.quant_method.apply(qkv, first(res))
        aux = self._maybe_add_hidden_state([], 0, res, None)
        n = len(layers)
        if self.pg_tail and {n - 1, n} & set(self.aux_hidden_state_layers):
            raise ValueError('PAITON_GLIMMER_TAIL=sampled: a drafter tap behind the last two layers')
        # paiton-halo fast-vision: keep MLP2 fixed-scale fused kernels on all text prefill
        # and all decode steps (CUDA graphs), and fall back to per-token dynamic scaling
        # only on eager multimodal prefill steps where embed_input_ids merged real images.
        mm_dynamic = (
            os.environ.get('PAITON_GLIMMER_MLP2_MM_DYNAMIC') == '1'
            and getattr(self, 'pg_mm_active', False)
            and not torch.cuda.is_current_stream_capturing()
        )
        for i, x in enumerate(layers):
            gu, down = (x.mlp.gate_up_proj, x.mlp.down_proj)
            if getattr(down, 'pg_fixed', None) and not mm_dynamic:
                res, y = down.quant_method.apply_mlp2(down, x.self_attn.attend_fused(y, codes), res, x.post_attention_layernorm, x.pre_feedforward_layernorm, gu)
            else:
                res, y = gu.quant_method.apply_post(gu, x.self_attn.attend_fused(y, codes), res, x.post_attention_layernorm, x.pre_feedforward_layernorm)
                y = down.quant_method.apply_silu(down, y)
            if self.pg_tail and i == n - 2:
                y = torch.ops.vllm.paiton_glimmer_tail(y, res, codes, _encode_layer_name(self.pg_tail))
                break
            if i + 1 < n:
                nxt = layers[i + 1]
                qkv = nxt.self_attn.qkv_proj
                res, y = qkv.quant_method.apply_post(qkv, y, res, x.post_feedforward_layernorm, nxt.input_layernorm)
            else:
                post = x.post_feedforward_layernorm
                res, y = native.fused_op('post_final')(y, res, post.weight, self.norm.weight, post.eps, self.norm.eps)
            self._maybe_add_hidden_state(aux, i + 1, res, None)
        return (y, aux) if aux else y

def fused_layer():
    mode = os.environ.get('PAITON_GLIMMER_LAYER', 'split')
    if mode not in ('split', 'fused'):
        raise ValueError(f'PAITON_GLIMMER_LAYER={mode}: expected split or fused')
    if mode == 'fused':
        if not native_attention():
            raise ValueError('PAITON_GLIMMER_LAYER=fused needs PAITON_GLIMMER_ATTN=native')
        abi = native.lib('ops').PaitonGlimmerOpsAbiVersion()
        if abi != 2:
            raise ValueError(f'PAITON_GLIMMER_LAYER=fused needs the ops library ABI 2 (two norm eps values), got ABI {abi}')
        for name in ('embed_linear', 'embed_mixed_linear', 'post_linear', 'silu_linear', 'mlp2_linear', 'rows_linear', 'post_final'):
            native.fused_op(name)
    return mode == 'fused'

def int8_embedding():
    mode = os.environ.get('PAITON_GLIMMER_EMBED', 'bf16')
    if mode not in ('bf16', 'int8'):
        raise ValueError(f'PAITON_GLIMMER_EMBED={mode}: expected bf16 or int8')
    return mode == 'int8'

def native_head():
    mode = os.environ.get('PAITON_GLIMMER_HEAD', 'bf16')
    if mode not in ('bf16', 'int8', 'low'):
        raise ValueError(f'PAITON_GLIMMER_HEAD={mode}: expected bf16, int8 or low')
    return None if mode == 'bf16' else mode

def drafter_int8_head():
    mode = os.environ.get('PAITON_GLIMMER_DRAFTER_HEAD', 'shared')
    if mode not in ('shared', 'int8'):
        raise ValueError(f'PAITON_GLIMMER_DRAFTER_HEAD={mode}: expected shared or int8')
    if mode == 'int8' and (not (native_head() == 'low' and drafter.enabled())):
        raise ValueError('PAITON_GLIMMER_DRAFTER_HEAD=int8 needs PAITON_GLIMMER_HEAD=low and PAITON_GLIMMER_DRAFTER=native')
    return mode == 'int8'

def pack_id():
    p = os.path.join(os.environ.get('PAITON_GLIMMER_DIR', linear.DEFAULT_DIR), 'w3rot-manifest.json')
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16] if os.path.exists(p) else None

def attention_patch():
    new = {'MuseGlimmerAttention': PaitonGlimmerAttention} if native_attention() else {}
    if fused_layer():
        new['MuseGlimmerModel'] = PaitonGlimmerModel
    elif int8_embedding():
        raise ValueError('PAITON_GLIMMER_EMBED=int8 needs PAITON_GLIMMER_LAYER=fused')
    elif tail.enabled():
        raise ValueError('PAITON_GLIMMER_TAIL=sampled needs PAITON_GLIMMER_LAYER=fused')
    return mock.patch.multiple(_stock, **new) if new else contextlib.nullcontext()
GRAPH_SWITCHES = [f'PAITON_GLIMMER_{k}' for k in ('ACT', 'AMODE1', 'ATTN', 'DRAFTER', 'DRAFTER_HEAD', 'DRAFTER_ORDER2', 'DRAFTER_WIDE', 'DRAFTER_WIDE32', 'DRAFTER_WIDE64_V2', 'DRAFTER_WORDS', 'EMBED', 'END_READ', 'GEMV_64B', 'GEMV_CLOSE32', 'GEMV_CLOSE64', 'GEMV_P64', 'GEMV_TIGHT', 'HEAD', 'HEAD_LOW8', 'LAYER', 'LINEAR', 'MLP2', 'PFATTN', 'PREFILL', 'READAHEAD', 'READAHEAD_64', 'READAHEAD_ATTN', 'READAHEAD_ONE', 'READAHEAD_OPS', 'READAHEAD_ROWS', 'ROWS16', 'ROWS16G', 'ROWS32G', 'SAMPLER', 'SAMPLER_BMAX', 'SAMPLER_TOP', 'STEP', 'TAIL', 'TREE', 'VISION', 'W3_64')]

@MULTIMODAL_REGISTRY.register_processor(vision.Processor, info=vision.Info, dummy_inputs=_stock.MuseGlimmerDummyInputsBuilder)
class PaitonGlimmerForConditionalGeneration(_stock.MuseGlimmerForCausalLM):
    requires_raw_input_tokens = tree.enabled()

    def __init__(self, *, vllm_config, prefix=''):
        if getattr(vllm_config, 'lora_config', None) is not None:
            raise ValueError('LoRA adapters are not supported: the Paiton kernels run the packed weights directly. Start without --enable-lora.')
        drafter.check_wide(vllm_config)
        drafter.check_search(vllm_config)
        drafter.order2_on(vllm_config)
        if sampler.active():
            sampler.check(vllm_config)
        vllm_config.additional_config = {**(vllm_config.additional_config or {}), 'paiton_glimmer': {'pack': pack_id(), **{k: os.environ[k] for k in GRAPH_SWITCHES if k in os.environ}, **({'mlp2': [fixed for fixed, *_ in native.mlp2_table().values()]} if native.MLP2 else {})}}
        native.check_act()
        if native.PREFILL == 'a4':
            exact_tail.install_rows()
            top = max(getattr(vllm_config.compilation_config, 'cudagraph_capture_sizes', None) or [0])
            if top > native.GEMV_MAX_ROWS:
                native.logger.warning('paiton_glimmer: fast prompts: steps of up to %d rows run recorded graphs, all of their rows exact', top)
        if native.ACT != 'fp8' and native_attention():
            attention.lib()
        with attention_patch():
            super().__init__(vllm_config=vllm_config, prefix=prefix)
        if native.MLP2:
            native.check_mlp2(len(self.model.layers), fused_layer())
        step.install(native_attention())
        self.pg_head = native_head()
        if native.HEAD_LOW8 and self.pg_head != 'low':
            raise ValueError('PAITON_GLIMMER_HEAD_LOW8 needs PAITON_GLIMMER_HEAD=low')
        self.pg_drafter_head = drafter_int8_head() and vllm_config.speculative_config is not None
        if self.pg_head:
            if vllm_config.speculative_config is not None and (not drafter.enabled()):
                raise ValueError("PAITON_GLIMMER_HEAD: a native head, not with vLLM's own drafter (PAITON_GLIMMER_DRAFTER=native)")
            native.lib('head' if self.pg_head != 'low' else 'head_low8' if native.HEAD_LOW8 else 'head_low')
            del self.lm_head.weight
        if native.AHEAD or native.AHEAD_OPS or native.AHEAD_ATTN:
            native.check_ahead(vllm_config, fused_layer())
        self.pg_ahead = self.pg_w3 = self.pg_mlp2 = False
        self.pg_native_vision = vision.mode() != 'stock' and self.vision_encoder is not None
        if self.pg_native_vision:
            native.lib('vision')
        self.pg_tree = None
        if tree.enabled():
            if not native_attention():
                raise ValueError('PAITON_GLIMMER_TREE needs PAITON_GLIMMER_ATTN=native')
            if not sampler.active():
                raise ValueError('PAITON_GLIMMER_TREE needs PAITON_GLIMMER_SAMPLER=native')
            if step.mode() != 'native':
                raise ValueError('PAITON_GLIMMER_TREE needs PAITON_GLIMMER_STEP=native')
            mc = getattr(vllm_config, 'model_config', None)
            if getattr(mc, 'enable_prompt_embeds', False):
                raise ValueError('PAITON_GLIMMER_TREE: not with --enable-prompt-embeds')
            self.pg_tree = torch.zeros(2, vllm_config.scheduler_config.max_num_batched_tokens, dtype=torch.int32)
            self.pg_ids = (self.model.pg_embed_codes if getattr(self.model, 'pg_embed', False) else self.model.embed_tokens.weight).shape[0]
        self.pg_mm_set = None
        mc = getattr(vllm_config, 'model_config', None)
        if getattr(mc, 'supports_multimodal_inputs', False) and getattr(self.model, 'pg_embed', False):
            if getattr(mc, 'enable_prompt_embeds', False):
                logger.info('paiton_glimmer: --enable-prompt-embeds, text rows of this server come from the embedding outside the graph')
            elif native.embed_mixed() is None:
                logger.info('paiton_glimmer: no EmbedNormQuantMixed in the row library, text rows of this server come from the embedding outside the graph')
            else:
                self.requires_raw_input_tokens = True
                self.pg_mm_set = 0
                self.pg_mm_zero = torch.zeros(1, self.model.pg_embed_codes.shape[1], dtype=torch.bfloat16)
                self.model.register_buffer('pg_mm', torch.zeros(vllm_config.scheduler_config.max_num_batched_tokens, dtype=torch.uint8), persistent=False)

    def forward(self, input_ids, positions, intermediate_tensors=None, inputs_embeds=None, **kwargs):
        if inputs_embeds is None or torch.cuda.is_current_stream_capturing():
            self.model.pg_mm_active = False
        if self.pg_tree is not None:
            if input_ids is None:
                raise ValueError('PAITON_GLIMMER_TREE: a step without token ids')
            n = input_ids.shape[0]
            ids, codes = (self.pg_tree[0, :n], self.pg_tree[1, :n])
            if tree.deep():
                tree.split(input_ids, self.pg_ids, ids, codes, attention._stream(input_ids.device))
            else:
                torch.bitwise_right_shift(input_ids, tree.SHIFT, out=codes)
                torch.bitwise_and(input_ids, tree.MASK, out=ids)
                ids.clamp_(max=self.pg_ids - 1)
            input_ids, positions = (ids, codes)
        if native.W3_64 or native.MLP2:
            native.STEP_RAN[0], native.STEP_ROWS[0] = (True, (input_ids if input_ids is not None else inputs_embeds).shape[0])
        if native.W3_64:
            native._W3_DONE.update(fast=0, other=0)
            native.STEP_PIECES[0] = native._in_pieces()
            if not self.pg_w3:
                native.w3_ready()
                self.pg_w3 = True
        if native.MLP2:
            native._FF.update(dict.fromkeys(native._FF, 0))
            native._FF_ENDED[0] = False
            if not self.pg_mlp2:
                native.mlp2_ready()
                layers = [(x.mlp.gate_up_proj, x.mlp.down_proj) for x in self.model.layers]
                if native.MLP2_PAIRED:
                    native.pair_ready(layers)
                if native.END_READ:
                    native.end_read_ready(layers)
                self.pg_mlp2 = True
        if native.AHEAD or native.AHEAD_OPS or native.AHEAD_ATTN:
            native._READS[:], native._READS_OPS[:] = ((0, 0), (0,))
            native.STEP_RAN[0] = True
            if not (self.pg_ahead and (native._PLAN or native._PLAN_OPS or native._PLAN_ATTN)):
                native.plan_ahead([[m.pg_wk for m in (x.self_attn.qkv_proj, x.self_attn.o_proj, x.mlp.gate_up_proj, x.mlp.down_proj)] for x in self.model.layers], self.pg_head_codes if self.pg_head else self.lm_head.weight, {i for i, x in enumerate(self.model.layers) if getattr(x.mlp.down_proj, 'pg_fixed', None)})
                self.pg_ahead = True
        return super().forward(input_ids, positions, intermediate_tensors, inputs_embeds, **kwargs)

    def embed_input_ids(self, input_ids, multimodal_embeddings=None, *, is_multimodal=None):
        if getattr(self, 'pg_mm_set', None) is None:
            if getattr(self, 'pg_tree', None) is not None:
                input_ids = tree.plain_ids(input_ids, self.pg_ids)
            return super().embed_input_ids(input_ids, multimodal_embeddings, is_multimodal=is_multimodal)
        if self.pg_mm_set:
            self.model.pg_mm[:self.pg_mm_set].zero_()
            self.pg_mm_set = 0
        if multimodal_embeddings is None or len(multimodal_embeddings) == 0:
            self.model.pg_mm_active = False
            return self.pg_mm_zero[:0]
        self.pg_mm_set = input_ids.shape[0]
        self.model.pg_mm_active = True
        self.model.pg_mm[:self.pg_mm_set].copy_(is_multimodal)
        return _merge_multimodal_embeddings(self.pg_mm_zero.expand(self.pg_mm_set, -1).clone(), multimodal_embeddings, is_multimodal)

    def _encode_pixel_values(self, pixel_values, grid_thw):
        if self.pg_native_vision:
            return vision.encode(self, pixel_values, grid_thw)
        return super()._encode_pixel_values(pixel_values, grid_thw)

    def load_weights(self, weights):
        d = os.environ.get('PAITON_GLIMMER_DIR', linear.DEFAULT_DIR)
        q = getattr(self.model.layers[0].mlp.down_proj, 'quant_method', None)
        if isinstance(q, linear.PaitonGlimmerLinearMethod):
            sites = linear.read_overlay(d)['sites']
            weights = (nw for nw in weights if nw[0].rsplit('.', 1)[0] not in sites)
            weights = _chain(weights, linear.iter_overlay(d))
        dropped, own = (set(), set())
        if getattr(self.model, 'pg_embed', False):
            dropped.add(EMBED + '.weight')
            for name, t in zip(('pg_embed_codes', 'pg_embed_scale'), linear.read_rows(d, EMBED)):
                p = getattr(self.model, name)
                if (p.shape, p.dtype) != (t.shape, t.dtype):
                    raise ValueError(f'paiton_glimmer: embedding {t.dtype} {tuple(t.shape)}, expected {p.dtype} {tuple(p.shape)}')
                p.data.copy_(t)
                own.add('model.' + name)
        if self.pg_head:
            dropped.add('lm_head.weight')
            dev = self.model.norm.weight.device
            codes, scale, self.pg_head_bits = linear.read_low_head(d) if self.pg_head == 'low' else (*linear.read_rows(d, 'lm_head'), 8)
            if native.HEAD_LOW8 and self.pg_head_bits != 4:
                raise ValueError(f'PAITON_GLIMMER_HEAD_LOW8 needs a 4-bit LM head, this overlay has {self.pg_head_bits} bits')
            self.pg_head_codes, self.pg_head_scale = (torch.nn.Parameter(t.to(dev), requires_grad=False) for t in (codes, scale))
            own |= {'pg_head_codes', 'pg_head_scale'}
            if getattr(self, 'pg_drafter_head', False):
                rows = linear.read_rows(d, 'lm_head')
                got, want = ([(t.dtype, tuple(t.shape)) for t in rows], [(torch.int8, tuple(scale.shape[:1]) + (scale.shape[1] * linear.GROUP,)), (torch.float32, tuple(scale.shape[:1]))])
                if got != want:
                    raise ValueError(f'paiton_glimmer: int8 lm_head for the drafter {got}, expected {want}')
                self.pg_drafter_codes, self.pg_drafter_scale = (torch.nn.Parameter(t.to(dev), requires_grad=False) for t in rows)
                own |= {'pg_drafter_codes', 'pg_drafter_scale'}
                native.logger.info('paiton_glimmer: LM head: %d-bit rows for the target, int8 rows for the drafter', self.pg_head_bits)
        self.pg_ahead = self.pg_w3 = self.pg_mlp2 = False
        done = super().load_weights((nw for nw in weights if nw[0] not in dropped))
        if getattr(self, 'pg_native_vision', False):
            int8 = vision.mode() == 'int8'
            self.pg_vision = (*vision.weights(self, int8), vision.workspace(int8, self.vision_projection.weight.device))
        return done | own if own else done

    def compute_logits(self, hidden_states):
        if native.AHEAD_64 or native.W3_64 or native.MLP2:
            native.count_64(hidden_states.shape[0])
        if getattr(self.model, 'pg_tail', None) and tail.unread():
            v = self.pg_head_codes.shape[0] if self.pg_head else self.lm_head.weight.shape[0]
            return torch.zeros((hidden_states.shape[0], v), dtype=torch.float32, device=hidden_states.device)
        raw_wanted = sampler.active()
        if not self.pg_head:
            return self.logits_processor(self.lm_head, hidden_states).float() if raw_wanted else super().compute_logits(hidden_states)
        cap = self.final_logit_softcapping
        raw = native.head_logits(hidden_states, self.pg_head_codes, self.pg_head_scale) if self.pg_head_bits == 8 else native.low_head_logits(hidden_states, self.pg_head_codes, self.pg_head_scale, self.pg_head_bits)
        if raw_wanted:
            return raw
        return raw.mul_(self.output_multiplier / cap).tanh_().mul_(cap)
