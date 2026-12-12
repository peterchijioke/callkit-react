'use client';

import React, { useEffect, useRef } from 'react';
import type { Participant } from '@peterchijioke/callkit-core';
import { useMediaDevices } from '../hooks/useMediaDevices';

type SinkCapableElement = HTMLMediaElement & {
  setSinkId?: (deviceId: string) => Promise<void>;
};

export interface VideoViewProps
  extends Omit<React.VideoHTMLAttributes<HTMLVideoElement>, 'src'> {
  /** Pass either a `Participant` or a raw `MediaStream`. */
  participant?: Participant | null;
  stream?: MediaStream | null;
  /** Horizontally mirror the video (defaults to `true` for local participant). */
  mirror?: boolean;
  /** Override speaker output device ID. Defaults to `selectedDevices.audioOutputId`. */
  audioOutputId?: string | null;
}

export function VideoView({
  participant,
  stream: streamProp,
  mirror,
  audioOutputId,
  muted,
  autoPlay = true,
  playsInline = true,
  style,
  ...rest
}: VideoViewProps): React.ReactElement {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const { selectedDevices } = useMediaDevices();

  const resolvedStream = streamProp ?? participant?.stream ?? null;
  const isLocal = participant?.isLocal ?? false;
  const shouldMirror = mirror ?? isLocal;
  const shouldMute = muted ?? isLocal;
  const sinkId = audioOutputId ?? selectedDevices.audioOutputId;

  useEffect(() => {
    const el = videoRef.current;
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
    const el = videoRef.current as SinkCapableElement | null;
    if (!el || !sinkId || shouldMute || typeof el.setSinkId !== 'function') return;
    void el.setSinkId(sinkId).catch(() => {
      // Ignore unsupported sink errors
    });
  }, [sinkId, shouldMute]);

  return (
    <video
      ref={videoRef}
      autoPlay={autoPlay}
      playsInline={playsInline}
      muted={shouldMute}
      style={{
        transform: shouldMirror ? 'scaleX(-1)' : undefined,
        ...style,
      }}
      {...rest}
    />
  );
}
