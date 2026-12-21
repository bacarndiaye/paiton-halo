import React from "react";
import { Composition } from "remotion";
import { PaitonHaloVideo, TIMELINES } from "./PaitonHaloVideo";
import { PaitonHalo500Video } from "./PaitonHalo500Video";
import timeline500 from "./data/timeline_500_fr.json";
import timeline500En from "./data/timeline_500_en.json";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PaitonHaloEN"
        component={PaitonHaloVideo}
        durationInFrames={TIMELINES.en.totalDurationInFrames}
        fps={TIMELINES.en.fps}
        width={1920}
        height={1080}
        defaultProps={{ lang: "en" }}
      />
      <Composition
        id="PaitonHaloFR"
        component={PaitonHaloVideo}
        durationInFrames={TIMELINES.fr.totalDurationInFrames}
        fps={TIMELINES.fr.fps}
        width={1920}
        height={1080}
        defaultProps={{ lang: "fr" }}
      />
      <Composition
        id="PaitonHalo500FR"
        component={PaitonHalo500Video}
        durationInFrames={timeline500.totalDurationInFrames}
        fps={timeline500.fps}
        width={1920}
        height={1080}
        defaultProps={{ lang: "fr" }}
      />
      <Composition
        id="PaitonHalo500EN"
        component={PaitonHalo500Video}
        durationInFrames={timeline500En.totalDurationInFrames}
        fps={timeline500En.fps}
        width={1920}
        height={1080}
        defaultProps={{ lang: "en" }}
      />
    </>
  );
};
