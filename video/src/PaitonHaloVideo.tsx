import React from "react";
import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import type { Lang, SceneTiming, TimelineData } from "./data/copy";
import timelineEn from "./data/timeline_en.json";
import timelineFr from "./data/timeline_fr.json";
import { Scene01Intro } from "./scenes/Scene01Intro";
import { Scene02Topology } from "./scenes/Scene02Topology";
import { Scene03HostCache } from "./scenes/Scene03HostCache";
import { Scene04EngineProfile } from "./scenes/Scene04EngineProfile";
import { Scene05Entrypoint } from "./scenes/Scene05Entrypoint";
import { Scene06Systemd } from "./scenes/Scene06Systemd";
import { Scene07Telemetry } from "./scenes/Scene07Telemetry";
import { Scene08QuickStart } from "./scenes/Scene08QuickStart";

export const TIMELINES: Record<Lang, TimelineData> = {
  en: timelineEn as TimelineData,
  fr: timelineFr as TimelineData,
};

const renderSceneVisual = (lang: Lang, scene: SceneTiming) => {
  switch (scene.id) {
    case "01_intro":
      return <Scene01Intro lang={lang} cues={scene.cues} />;
    case "02_topology":
      return <Scene02Topology lang={lang} cues={scene.cues} />;
    case "03_host_cache":
      return <Scene03HostCache lang={lang} cues={scene.cues} />;
    case "04_engine_profile":
      return <Scene04EngineProfile lang={lang} cues={scene.cues} />;
    case "05_entrypoint":
      return <Scene05Entrypoint lang={lang} cues={scene.cues} />;
    case "06_systemd":
      return <Scene06Systemd lang={lang} cues={scene.cues} />;
    case "07_telemetry":
      return <Scene07Telemetry lang={lang} cues={scene.cues} />;
    case "08_quickstart":
      return <Scene08QuickStart lang={lang} cues={scene.cues} />;
    default:
      return null;
  }
};

export type PaitonHaloProps = {
  readonly lang: Lang;
};

export const PaitonHaloVideo: React.FC<PaitonHaloProps> = ({ lang }) => {
  const timeline = TIMELINES[lang];
  const transitionFrames = timeline.transitionFrames;

  return (
    <TransitionSeries>
      {timeline.scenes.map((scene, idx) => (
        <React.Fragment key={scene.id}>
          <TransitionSeries.Sequence name={scene.id} durationInFrames={scene.durationInFrames}>
            {renderSceneVisual(lang, scene)}
            <Sequence from={scene.leadInFrames}>
              <Audio src={staticFile(scene.audioFile)} />
            </Sequence>
          </TransitionSeries.Sequence>
          {idx < timeline.scenes.length - 1 ? (
            <TransitionSeries.Transition
              presentation={fade()}
              timing={linearTiming({ durationInFrames: transitionFrames })}
            />
          ) : null}
        </React.Fragment>
      ))}
    </TransitionSeries>
  );
};
