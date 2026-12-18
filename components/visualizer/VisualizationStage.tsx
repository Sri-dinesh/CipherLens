'use client';

import React from 'react';
import { DetailLevel, VisualPayload } from '@/lib/algorithms/types';
import AesStateRenderer from './renderers/AesStateRenderer';
import BlockModeRenderer from './renderers/BlockModeRenderer';
import CipherGridRenderer from './renderers/CipherGridRenderer';
import FeistelDesRenderer from './renderers/FeistelDesRenderer';
import HashPipelineRenderer from './renderers/HashPipelineRenderer';
import NumberTheoryRenderer from './renderers/NumberTheoryRenderer';
import ProtocolSequenceRenderer from './renderers/ProtocolSequenceRenderer';
import SignatureFlowRenderer from './renderers/SignatureFlowRenderer';

interface Props {
  visual: VisualPayload;
  detailLevel: DetailLevel;
  instantMode: boolean;
}

export function VisualizationStage({ visual, detailLevel, instantMode }: Props) {
  switch (visual.kind) {
    case 'cipher-grid':
      return <CipherGridRenderer visual={visual} detailLevel={detailLevel} instantMode={instantMode} />;
    case 'block-mode':
      return <BlockModeRenderer visual={visual} detailLevel={detailLevel} instantMode={instantMode} />;
    case 'feistel-des':
      return <FeistelDesRenderer visual={visual} detailLevel={detailLevel} instantMode={instantMode} />;
    case 'aes-state':
      return <AesStateRenderer visual={visual} detailLevel={detailLevel} instantMode={instantMode} />;
    case 'number-theory':
      return <NumberTheoryRenderer visual={visual} detailLevel={detailLevel} instantMode={instantMode} />;
    case 'hash-pipeline':
      return <HashPipelineRenderer visual={visual} detailLevel={detailLevel} instantMode={instantMode} />;
    case 'signature-flow':
      return <SignatureFlowRenderer visual={visual} detailLevel={detailLevel} />;
    case 'protocol-sequence':
      return <ProtocolSequenceRenderer visual={visual} detailLevel={detailLevel} instantMode={instantMode} />;
  }
}
