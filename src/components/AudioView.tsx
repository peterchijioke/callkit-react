'use client';

import React, { useEffect, useRef } from 'react';
import type { Participant } from '@peterchijioke/callkit-core';
import { useMediaDevices } from '../hooks/useMediaDevices';

type SinkCapableElement = HTMLMediaElement & {
  setSinkId?: (deviceId: string) => Promise<void>;
};

export interface AudioViewProps
  extends Omit<React.AudioHTMLAttributes<HTMLAudioElement>, 'src'> {
  participant?: Participant | null;
  stream?: MediaStream | null;
  audioOutputId?: string | null;
}

export function AudioView({
  participant,
  stream: streamProp,
  audioOutputId,
  muted,
  autoPlay = true,
  ...rest
}: AudioViewProps): React.ReactElement {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { selectedDevices } = useMediaDevices();

  const resolvedStream = streamProp ?? participant?.stream ?? null;
  const isLocal = participant?.isLocal ?? false;
  const shouldMute = muted ?? isLocal;
  const sinkId = audioOutputId ?? selectedDevices.audioOutputId;

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    if (el.srcObject !== resolvedStream) {
      el.srcObject = resolvedStream;
    }
    return () => {
      if (el.srcObject === resolvedStream) {
        el.srcObject = null;
      }
    };
  }, [resolvedStream]);

  useEffect(() => {
    const el = audioRef.current as SinkCapableElement | null;
    if (!el || !sinkId || shouldMute || typeof el.setSinkId !== 'function') return;
    void el.setSinkId(sinkId).catch(() => {
      // Ignore unsupported sink errors
    });
  }, [sinkId, shouldMute]);

  return <audio ref={audioRef} autoPlay={autoPlay} muted={shouldMute} {...rest} />;
}
