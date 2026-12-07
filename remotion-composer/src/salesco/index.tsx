import { registerRoot, Composition } from "remotion";
import React from "react";
import { TlKgReel, TLKG_DURATION } from "./TlKgReel";

const Root: React.FC = () => (
  <Composition id="SalesCoTlKgReel" component={TlKgReel} durationInFrames={TLKG_DURATION} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
