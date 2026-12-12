import React from 'react';
import { render, act, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(cleanup);
import {
  CallClient,
  type MediaAdapter,
  type SignalingAdapter,
  type SignalingState,
  type SignalMessage,
} from '@peterchijioke/callkit-core';
import { CallProvider, useCall, useCallClient, useLocalMedia, useParticipants, VideoView } from '../src';

class FakeSignaling implements SignalingAdapter {
  state: SignalingState = 'disconnected';
  private handlers = new Set<(m: SignalMessage) => void>();
  async connect() {
    this.state = 'connected';
  }
  async disconnect() {
    this.state = 'disconnected';
  }
  send(msg: SignalMessage) {
    if (msg.type === 'join') {
      queueMicrotask(() => {
        this.handlers.forEach((h) =>
          h({
            type: 'joined',
            roomId: msg.roomId,
            peerId: msg.peerId,
            participants: [],
          })
        );
      });
    }
  }
  onMessage(h: (m: SignalMessage) => void) {
    this.handlers.add(h);
    return () => this.handlers.delete(h);
  }
  onStateChange() {
    return () => {};
  }
}

function createFakeMediaAdapter(): MediaAdapter {
  const mkTrack = (kind: 'audio' | 'video') =>
    ({
      id: `${kind}-1`,
      kind,
      enabled: true,
      stop: vi.fn(),
      getSettings: () => ({ deviceId: `${kind}-dev` }),
    }) as unknown as MediaStreamTrack;

  const mkStream = (tracks: MediaStreamTrack[]) =>
    ({
      id: 'local-stream',
      getTracks: () => tracks,
      getAudioTracks: () => tracks.filter((t) => t.kind === 'audio'),
      getVideoTracks: () => tracks.filter((t) => t.kind === 'video'),
      addTrack: vi.fn(),
      removeTrack: vi.fn(),
    }) as unknown as MediaStream;

  return {
    getUserMedia: async () => mkStream([mkTrack('audio'), mkTrack('video')]),
    enumerateDevices: async () => [
      { deviceId: 'audio-dev', kind: 'audioinput', label: 'Mic 1' },
      { deviceId: 'video-dev', kind: 'videoinput', label: 'Cam 1' },
    ],
    createPeerConnection: () => ({}) as RTCPeerConnection,
    createMediaStream: (t = []) => mkStream(t),
  };
}

function TestRoom() {
  const { state, join } = useCall();
  const { audioEnabled, toggleAudio } = useLocalMedia();
  const { localParticipant } = useParticipants();

  return (
    <div>
      <span data-testid="state">{state}</span>
      <span data-testid="audio">{String(audioEnabled)}</span>
      <button onClick={() => void join({ roomId: 'r1', peerId: 'u1' })}>Join</button>
      <button onClick={() => toggleAudio()}>ToggleAudio</button>
      <VideoView data-testid="local-video" participant={localParticipant} />
    </div>
  );
}

describe('@peterchijioke/callkit-react', () => {
  it('connects via CallProvider and updates hooks on join & mute toggle', async () => {
    const client = new CallClient({
      signaling: new FakeSignaling(),
      mediaAdapter: createFakeMediaAdapter(),
    });

    const { getByTestId, getByText } = render(
      <CallProvider client={client}>
        <TestRoom />
      </CallProvider>
    );

    expect(getByTestId('state').textContent).toBe('idle');

    await act(async () => {
      getByText('Join').click();
      await new Promise((r) => setTimeout(r, 10));
    });

    expect(getByTestId('state').textContent).toBe('connected');
    expect(getByTestId('audio').textContent).toBe('true');

    await act(async () => {
      getByText('ToggleAudio').click();
    });

    expect(getByTestId('audio').textContent).toBe('false');
  });

  it('does not recreate CallClient when parent re-renders with an inline iceServers array', () => {
    const signaling = new FakeSignaling();
    const seenClients: Array<CallClient | null> = [];

    function Observer() {
      const client = useCallClient();
      seenClients.push(client);
      return null;
    }

    const { rerender } = render(
      <CallProvider signaling={signaling} iceServers={[{ urls: 'stun:stun.example.com:3478' }]}>
        <Observer />
      </CallProvider>
    );

    const firstClient = seenClients.at(-1);
    expect(firstClient).toBeInstanceOf(CallClient);

    rerender(
      <CallProvider signaling={signaling} iceServers={[{ urls: 'stun:stun.example.com:3478' }]}>
        <Observer />
      </CallProvider>
    );

    expect(seenClients.at(-1)).toBe(firstClient);
  });

  it('syncs useLocalMedia mute state even before joining a room (pre-call preview)', async () => {
    const client = new CallClient({
      signaling: new FakeSignaling(),
      mediaAdapter: createFakeMediaAdapter(),
    });

    const { getByTestId } = render(
      <CallProvider client={client}>
        <TestRoom />
      </CallProvider>
    );

    await act(async () => {
      await client.media.startLocalMedia({ audio: true, video: true });
    });
    expect(getByTestId('audio').textContent).toBe('true');

    await act(async () => {
      client.media.setAudioEnabled(false);
    });
    expect(getByTestId('audio').textContent).toBe('false');
  });
});
