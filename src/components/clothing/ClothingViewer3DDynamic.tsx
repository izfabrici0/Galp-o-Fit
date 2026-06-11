'use client';

import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

const ClothingViewer3D = dynamic(
  () => import('@/components/clothing/ClothingViewer3D'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[300px] rounded-2xl bg-graphite flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-6 h-6 text-electric-blue animate-spin" />
          <span className="text-xs text-ice-muted">Carregando modelo 3D...</span>
        </div>
      </div>
    ),
  }
);

export default ClothingViewer3D;
