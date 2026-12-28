import { registerRoot, Composition } from "remotion";
import React from "react";
import { TlKgReel, TLKG_DURATION } from "./TlKgReel";
import { CuriosityReel, ReelProps } from "./CuriosityReel";
import props from "./curiosity-props.json";
import h03 from "./hafta03-props.json";
const h03reels = h03 as unknown as Record<string, ReelProps>;

const reels = props as unknown as Record<string, ReelProps>;

const Root: React.FC = () => (
  <>
    <Composition id="SalesCoTlKgReel" component={TlKgReel} durationInFrames={TLKG_DURATION} fps={30} width={1080} height={1920} />
    {Object.entries(reels).map(([k, p]) => (
      <Composition key={k} id={`SalesCoMerak-${k}`} component={CuriosityReel} durationInFrames={Math.round(p.dur * 30)} fps={30} width={1080} height={1920} defaultProps={p} />
    ))}
    {Object.entries(h03reels).map(([k, p]) => (
      <Composition key={k} id={`SalesCoReel-${k}`} component={CuriosityReel} durationInFrames={Math.round(p.dur * 30)} fps={30} width={1080} height={1920} defaultProps={p} />
    ))}
  </>
);
registerRoot(Root);
