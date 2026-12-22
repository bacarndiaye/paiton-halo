import React from "react";
import { Composition, Still } from "remotion";
import { PaitonHaloVideo, TIMELINES } from "./PaitonHaloVideo";
import { SpeedThumbnail, SpeedVideo, speedFrames } from "./SpeedVideo";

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
      {(["fr", "en"] as const).map((lang) => (
        <React.Fragment key={lang}>
          <Composition
            id={`Speed-${lang}`}
            component={SpeedVideo}
            durationInFrames={speedFrames(lang)}
            fps={30}
            width={1920}
            height={1080}
            defaultProps={{ lang }}
          />
          <Still id={`SpeedThumbnail-${lang}`} component={SpeedThumbnail} width={1280} height={720} defaultProps={{ lang }} />
        </React.Fragment>
      ))}
    </>
  );
};
