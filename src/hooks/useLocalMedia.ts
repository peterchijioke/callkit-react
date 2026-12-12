'use client';

import { useCallback, useEffect, useState } from 'react';
import { useCallClient } from '../context';

export interface UseLocalMediaResult {
  stream: MediaStream | null;
  audioEnabled: boolean;
  videoEnabled: boolean;
  toggleAudio: () => boolean;
  toggleVideo: () => boolean;
  setAudioEnabled: (enabled: boolean) => boolean;
  setVideoEnabled: (enabled: boolean) => boolean;
}

export function useLocalMedia(): UseLocalMediaResult {
  const client = useCallClient();
  const [stream, setStream] = useState<MediaStream | null>(() => client?.media.localStream ?? null);
  const [audioEnabled, setAudioState] = useState<boolean>(() => client?.media.audioEnabled ?? false);
  const [videoEnabled, setVideoState] = useState<boolean>(() => client?.media.videoEnabled ?? false);

  useEffect(() => {
    if (!client) return;
    setStream(client.media.localStream);
    setAudioState(client.media.audioEnabled);
    setVideoState(client.media.videoEnabled);

    const unsubStream = client.on('localStreamUpdated', (nextStream) => {
      setStream(nextStream);
      setAudioState(client.media.audioEnabled);
      setVideoState(client.media.videoEnabled);
    });
    const unsubMute = client.media.on('muteStateChanged', ({ audioEnabled: a, videoEnabled: v }) => {
      setAudioState(a);
      setVideoState(v);
    });
    const unsubParticipant = client.on('participantUpdated', (p) => {
      if (p.isLocal) {
        setAudioState(p.audioEnabled);
        setVideoState(p.videoEnabled);
      }
    });

    return () => {
      unsubStream();
      unsubMute();
      unsubParticipant();
    };
  }, [client]);

  const toggleAudio = useCallback(() => {
    if (!client) return false;
    return client.toggleAudio();
  }, [client]);

  const toggleVideo = useCallback(() => {
    if (!client) return false;
    return client.toggleVideo();
  }, [client]);

  const setAudioEnabled = useCallback(
    (enabled: boolean) => {
      if (!client) return false;
      return client.setAudioEnabled(enabled);
    },
    [client]
  );

  const setVideoEnabled = useCallback(
    (enabled: boolean) => {
      if (!client) return false;
      return client.setVideoEnabled(enabled);
    },
    [client]
  );

  return {
    stream,
    audioEnabled,
    videoEnabled,
    toggleAudio,
    toggleVideo,
    setAudioEnabled,
    setVideoEnabled,
  };
}
