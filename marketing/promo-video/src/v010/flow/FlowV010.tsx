import React from 'react';
import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { FLOW_COPY } from './i18n';
import { V010FlowScene } from './V010FlowScene';

export const FlowV010: React.FC<{ locale: 'zh' | 'en' }> = ({ locale }) => {
  const copy = FLOW_COPY[locale];
  return (
    <AbsoluteFill>
      <Audio src={staticFile('flow-audio-v010.wav')} volume={0.95} />
      <V010FlowScene copy={copy} />
    </AbsoluteFill>
  );
};
