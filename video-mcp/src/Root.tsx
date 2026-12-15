import React from 'react';
import { Composition } from 'remotion';
import { McpExplainer, TOTAL_DURATION_FRAMES, VIDEO_FPS } from './McpExplainer';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="McpExplainer"
      component={McpExplainer}
      durationInFrames={TOTAL_DURATION_FRAMES}
      fps={VIDEO_FPS}
      width={1920}
      height={1080}
    />
  );
};
