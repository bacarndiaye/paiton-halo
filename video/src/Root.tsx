import React from "react";
import { Composition } from "remotion";
import { PaitonHaloVideo, TIMELINES } from "./PaitonHaloVideo";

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
    </>
  );
};
