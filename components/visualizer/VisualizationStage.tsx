'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { DetailLevel, VisualPayload } from '@/lib/algorithms/types';

function RendererLoading() {
  return (
    <div className="flex min-h-[220px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      Loading interactive visualizer...
    </div>
  );
}

const CipherGridRenderer = dynamic(() => import('./renderers/CipherGridRenderer'), {
  loading: RendererLoading,
});
const BlockModeRenderer = dynamic(() => import('./renderers/BlockModeRenderer'), {
  loading: RendererLoading,
});
const FeistelDesRenderer = dynamic(() => import('./renderers/FeistelDesRenderer'), {
  loading: RendererLoading,
});
const AesStateRenderer = dynamic(() => import('./renderers/AesStateRenderer'), {
  loading: RendererLoading,
});
const NumberTheoryRenderer = dynamic(() => import('./renderers/NumberTheoryRenderer'), {
  loading: RendererLoading,
});
const HashPipelineRenderer = dynamic(() => import('./renderers/HashPipelineRenderer'), {
  loading: RendererLoading,
});
const SignatureFlowRenderer = dynamic(() => import('./renderers/SignatureFlowRenderer'), {
  loading: RendererLoading,
});
const ProtocolSequenceRenderer = dynamic(() => import('./renderers/ProtocolSequenceRenderer'), {
  loading: RendererLoading,
});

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
