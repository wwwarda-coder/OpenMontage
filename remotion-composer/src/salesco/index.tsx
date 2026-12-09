import { registerRoot, Composition } from "remotion";
import React from "react";
import { TlKgReel, TLKG_DURATION } from "./TlKgReel";
import { CuriosityReel, ReelProps } from "./CuriosityReel";
import props from "./curiosity-props.json";

const reels = props as unknown as Record<string, ReelProps>;

const Root: React.FC = () => (
  <>
    <Composition id="SalesCoTlKgReel" component={TlKgReel} durationInFrames={TLKG_DURATION} fps={30} width={1080} height={1920} />
    {Object.entries(reels).map(([k, p]) => (
      <Composition key={k} id={`SalesCoMerak-${k}`} component={CuriosityReel} durationInFrames={Math.round(p.dur * 30)} fps={30} width={1080} height={1920} defaultProps={p} />
    ))}
  </>
);
registerRoot(Root);
