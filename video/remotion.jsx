import { Demonstrasi, duration } from "./Demonstrasi";
import React from "react";
import { AbsoluteFill, Composition, Img, interpolate, registerRoot, useCurrentFrame } from "remotion";
import logo from "../frontend/static/images/sehatwarga-logo.svg";

function Pembuka() {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#eff6f4", alignItems: "center", justifyContent: "center" }}>
      <Img src={logo} style={{ width: 780, opacity }} />
    </AbsoluteFill>
  );
}

function VideoProject() {
  return <><Composition id="DemonstrasiSehatWarga" component={Demonstrasi} durationInFrames={duration} fps={24} width={1920} height={1080} /><Composition id="Pembuka" component={Pembuka} durationInFrames={72} fps={24} width={1920} height={1080} /></>;
}

registerRoot(VideoProject);
