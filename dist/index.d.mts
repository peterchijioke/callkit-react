import React from 'react';
import { CallClient, SignalingAdapter, MediaTransport, IceServerConfig, CallState, JoinOptions, CallDeviceInfo, SelectedDevices, Participant } from '@peterchijioke/callkit-core';

interface CallProviderProps {
    /** Pass a pre-configured `CallClient` instance (recommended for custom adapters/transports). */
    client?: CallClient;
    /** Or provide a WebSocket signaling URL and let `CallProvider` manage the `CallClient` lifecycle. */
    signalingUrl?: string;
    /** Optional custom SignalingAdapter when not passing `client`. */
    signaling?: SignalingAdapter;
    /** Optional MediaTransport (e.g. `new SfuTransport(driver)`) when not passing `client`. */
    transport?: MediaTransport;
    /** Optional default ICE servers when not passing `client`. */
    iceServers?: IceServerConfig[];
    children: React.ReactNode;
}
declare function CallProvider({ client: externalClient, signalingUrl, signaling, transport, iceServers, children, }: CallProviderProps): React.ReactElement;
declare function useCallClient(): CallClient | null;
declare function useRequiredCallClient(): CallClient;

interface UseCallResult {
    state: CallState;
    roomId: string | null;
    localPeerId: string | null;
    error: Error | null;
    join: (options: JoinOptions) => Promise<void>;
    leave: () => Promise<void>;
}
declare function useCall(): UseCallResult;

interface UseLocalMediaResult {
    stream: MediaStream | null;
    audioEnabled: boolean;
    videoEnabled: boolean;
    toggleAudio: () => boolean;
    toggleVideo: () => boolean;
    setAudioEnabled: (enabled: boolean) => boolean;
    setVideoEnabled: (enabled: boolean) => boolean;
}
declare function useLocalMedia(): UseLocalMediaResult;

interface UseMediaDevicesResult {
    devices: CallDeviceInfo[];
    audioInputs: CallDeviceInfo[];
    videoInputs: CallDeviceInfo[];
    audioOutputs: CallDeviceInfo[];
    selectedDevices: SelectedDevices;
    refreshDevices: () => Promise<CallDeviceInfo[]>;
    switchAudioInput: (deviceId: string) => Promise<void>;
    switchVideoInput: (deviceId: string) => Promise<void>;
    setAudioOutput: (deviceId: string) => void;
}
declare function useMediaDevices(): UseMediaDevicesResult;

interface UseParticipantsResult {
    participants: Participant[];
    localParticipant: Participant | null;
    remoteParticipants: Participant[];
}
declare function useParticipants(): UseParticipantsResult;
declare function useParticipant(peerId: string): Participant | null;

interface VideoViewProps extends Omit<React.VideoHTMLAttributes<HTMLVideoElement>, 'src'> {
    /** Pass either a `Participant` or a raw `MediaStream`. */
    participant?: Participant | null;
    stream?: MediaStream | null;
    /** Horizontally mirror the video (defaults to `true` for local participant). */
    mirror?: boolean;
    /** Override speaker output device ID. Defaults to `selectedDevices.audioOutputId`. */
    audioOutputId?: string | null;
}
declare function VideoView({ participant, stream: streamProp, mirror, audioOutputId, muted, autoPlay, playsInline, style, ...rest }: VideoViewProps): React.ReactElement;

interface AudioViewProps extends Omit<React.AudioHTMLAttributes<HTMLAudioElement>, 'src'> {
    participant?: Participant | null;
    stream?: MediaStream | null;
    audioOutputId?: string | null;
}
declare function AudioView({ participant, stream: streamProp, audioOutputId, muted, autoPlay, ...rest }: AudioViewProps): React.ReactElement;

export { AudioView, type AudioViewProps, CallProvider, type CallProviderProps, type UseCallResult, type UseLocalMediaResult, type UseMediaDevicesResult, type UseParticipantsResult, VideoView, type VideoViewProps, useCall, useCallClient, useLocalMedia, useMediaDevices, useParticipant, useParticipants, useRequiredCallClient };
