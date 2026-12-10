'use client';

import Spline from '@splinetool/react-spline';
import { cn } from '@/lib/utils';

export function SplineScene({ className, scene, onLoad, onSplineMouseHover, onSplineMouseDown }) {
  return (
    <div className={cn('relative h-full w-full', className)}>
      <Spline
        scene={scene}
        className="h-full w-full"
        onLoad={onLoad}
        onSplineMouseHover={onSplineMouseHover}
        onSplineMouseDown={onSplineMouseDown}
      />
    </div>
  );
}
