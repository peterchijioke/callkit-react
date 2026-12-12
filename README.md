# `@peterchijioke/callkit-react`

SSR-safe React and Next.js (App Router `'use client'`) hooks and headless audio/video components for `@peterchijioke/callkit-core`.

> **Live Demo:** Test these hooks and components live in your browser at **[packages-site.vercel.app/demo/callkit](https://packages-site.vercel.app/demo/callkit)** (open in two tabs or share the room link).

## Companion Packages

| Package | Purpose |
| --- | --- |
| `@peterchijioke/callkit-react` | React & Next.js hooks and components (this package) |
| `@peterchijioke/callkit-core` | Shared WebRTC call engine (peer dependency) |
| `@peterchijioke/callkit-server` | Node.js signaling & room server |
| `@peterchijioke/callkit-react-native` | React Native mobile package |

## Installation

```bash
npm install @peterchijioke/callkit-core @peterchijioke/callkit-react
```

## Quick Start (Next.js App Router)

```tsx
'use client';

import {
  CallProvider,
  useCall,
  useLocalMedia,
  useMediaDevices,
  useParticipants,
  VideoView,
  AudioView,
} from '@peterchijioke/callkit-react';

function CallRoom() {
  const { state, join, leave, error } = useCall();
  const { audioEnabled, videoEnabled, toggleAudio, toggleVideo } = useLocalMedia();
  const {
    audioInputs,
    videoInputs,
    audioOutputs,
    selectedDevices,
    switchAudioInput,
    switchVideoInput,
    setAudioOutput,
  } = useMediaDevices();
  const { localParticipant, remoteParticipants } = useParticipants();

  return (
    <div>
      <p>Status: {state}</p>
      {error && <p>Error: {error.message}</p>}

      <div>
        <button onClick={() => join({ roomId: 'demo-room', peerId: 'alice', displayName: 'Alice' })}>
          Join Call
        </button>
        <button onClick={leave}>Leave</button>
        <button onClick={toggleAudio}>{audioEnabled ? 'Mute Mic' : 'Unmute Mic'}</button>
        <button onClick={toggleVideo}>{videoEnabled ? 'Camera Off' : 'Camera On'}</button>
      </div>

      {/* Device Pickers */}
      <select
        value={selectedDevices.audioInputId ?? ''}
        onChange={(e) => switchAudioInput(e.target.value)}
      >
        {audioInputs.map((d) => (
          <option key={d.deviceId} value={d.deviceId}>{d.label}</option>
        ))}
      </select>

      <select
        value={selectedDevices.videoInputId ?? ''}
        onChange={(e) => switchVideoInput(e.target.value)}
      >
        {videoInputs.map((d) => (
          <option key={d.deviceId} value={d.deviceId}>{d.label}</option>
        ))}
      </select>

      <select
        value={selectedDevices.audioOutputId ?? ''}
        onChange={(e) => setAudioOutput(e.target.value)}
      >
        {audioOutputs.map((d) => (
          <option key={d.deviceId} value={d.deviceId}>{d.label}</option>
        ))}
      </select>

      {/* Video Grid */}
      {localParticipant && <VideoView participant={localParticipant} />}
      {remoteParticipants.map((p) => (
        <div key={p.id}>
          <VideoView participant={p} />
          <AudioView participant={p} />
        </div>
      ))}
    </div>
  );
}

export default function CallPage() {
  return (
    <CallProvider signalingUrl="wss://signal.example.com/ws">
      <CallRoom />
    </CallProvider>
  );
}
```

---

## API Reference

### `<CallProvider>`

Provides a `CallClient` instance to all nested hooks and components. Safe to render during Next.js SSR (only instantiates browser WebRTC/WebSocket APIs on the client).

| Prop | Type | Description |
| --- | --- | --- |
| `client` | `CallClient` | Pass a pre-configured `CallClient` instance (e.g. with `SfuTransport` or custom signaling). |
| `signalingUrl` | `string` | WebSocket URL to automatically create a managed `CallClient` (destroyed on unmount). |
| `signaling` | `SignalingAdapter` | Custom signaling adapter when not passing `client`. |
| `transport` | `MediaTransport` | Optional transport (e.g. `new SfuTransport(driver)`) when not passing `client`. |
| `iceServers` | `IceServerConfig[]` | Default STUN/TURN servers when not passing `client` (stabilized by value so inline array literals will not recreate the client on re-render). |

### Hooks

#### `useCall()`
Manages call lifecycle and connection state.
- Returns: `{ state, roomId, localPeerId, error, join(options), leave() }`.

#### `useLocalMedia()`
Controls the local microphone and camera (stays in sync both during a call and in pre-call preview before `join()`).
- Returns: `{ stream, audioEnabled, videoEnabled, toggleAudio(), toggleVideo(), setAudioEnabled(bool), setVideoEnabled(bool) }`.

#### `useMediaDevices()`
Enumerates and switches microphones, cameras, and speakers.
- Returns:
  - `devices`: all `CallDeviceInfo[]`
  - `audioInputs` / `videoInputs` / `audioOutputs`: filtered device arrays
  - `selectedDevices`: `{ audioInputId, videoInputId, audioOutputId }`
  - `refreshDevices()`: re-queries available devices
  - `switchAudioInput(deviceId)`: hot-swaps active microphone
  - `switchVideoInput(deviceId)`: hot-swaps active camera
  - `setAudioOutput(deviceId)`: sets speaker output (applied automatically by `<VideoView>` and `<AudioView>` via `setSinkId`)

#### `useParticipants()` & `useParticipant(peerId)`
Subscribes reactively to participant joins, leaves, stream updates, and mute state changes.
- `useParticipants()` returns `{ participants, localParticipant, remoteParticipants }`.
- `useParticipant(peerId)` returns `Participant | null`.

#### `useCallClient()` & `useRequiredCallClient()`
Accesses the underlying `CallClient` instance directly (`useCallClient()` returns `null` during SSR; `useRequiredCallClient()` throws if called outside `<CallProvider>`).

### Components

#### `<VideoView>`
Headless `<video>` component that attaches `srcObject`, automatically mirrors and mutes the local preview, and routes speaker output via `setSinkId`.
- Props: `participant?`, `stream?`, `mirror?`, `audioOutputId?`, plus all standard `<video>` HTML attributes.

#### `<AudioView>`
Headless `<audio>` component for playing remote audio tracks with automatic `setSinkId` speaker routing.
- Props: `participant?`, `stream?`, `audioOutputId?`, plus all standard `<audio>` HTML attributes.

---

## License

MIT — see the [LICENSE](./LICENSE) file for details.
