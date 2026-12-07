'use client';

import { ReactLenis } from 'lenis/react';
import { MotionConfig } from 'framer-motion';
import React from 'react';

interface SmoothScrollProviderProps {
  children: React.ReactNode;
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  return (
    <MotionConfig reducedMotion="user">
      <ReactLenis root options={{ respectReducedMotion: true }}>
        {children}
      </ReactLenis>
    </MotionConfig>
  );
}
