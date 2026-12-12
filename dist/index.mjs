'use client';

// src/context.tsx
import React, { createContext, useContext, useEffect, useRef } from "react";
import {
  CallClient,
  WebSocketSignalingAdapter
} from "@peterchijioke/callkit-core";
import { jsx } from "react/jsx-runtime";
var CallContext = createContext(null);
function CallProvider({
  client: externalClient,
  signalingUrl,
  signaling,
  transport,
  iceServers,
  children
}) {
  const [managedClient, setManagedClient] = React.useState(null);
  const iceServersRef = useRef(iceServers);
  iceServersRef.current = iceServers;
  const iceServersKey = iceServers ? JSON.stringify(iceServers) : "";
  useEffect(() => {
    if (externalClient) {
      setManagedClient(null);
      return;
    }
    if (typeof window === "undefined") {
      return;
    }
    const adapter = signaling ?? (signalingUrl ? new WebSocketSignalingAdapter({ url: signalingUrl }) : null);
    if (!adapter) {
      throw new Error(
        "CallProvider requires either `client`, `signaling`, or `signalingUrl` prop."
      );
    }
    const created = new CallClient({
      signaling: adapter,
      transport,
      iceServers: iceServersRef.current
    });
    setManagedClient(created);
    return () => {
      void created.destroy();
    };
  }, [externalClient, signaling, signalingUrl, transport, iceServersKey]);
  const client = externalClient ?? managedClient;
  return /* @__PURE__ */ jsx(CallContext.Provider, { value: client, children });
}
function useCallClient() {
  return useContext(CallContext);
}
function useRequiredCallClient() {
  const client = useContext(CallContext);
  if (!client) {
    throw new Error("CallKit hooks must be used inside a <CallProvider> on the client.");
  }
  return client;
}

// src/hooks/useCall.ts
import { useCallback, useEffect as useEffect2, useState } from "react";
function useCall() {
  const client = useCallClient();
  const [state, setState] = useState(() => client?.state ?? "idle");
  const [roomId, setRoomId] = useState(() => client?.roomId ?? null);
  const [localPeerId, setLocalPeerId] = useState(() => client?.localPeerId ?? null);
  const [error, setError] = useState(null);
  useEffect2(() => {
    if (!client) return;
    setState(client.state);
    setRoomId(client.roomId);
    setLocalPeerId(client.localPeerId);
    const unsubState = client.on("stateChange", (next) => {
      setState(next);
      setRoomId(client.roomId);
      setLocalPeerId(client.localPeerId);
    });
    const unsubError = client.on("error", (err) => setError(err));
    return () => {
      unsubState();
      unsubError();
    };
  }, [client]);
  const join = useCallback(
    async (options) => {
      if (!client) {
        throw new Error("Cannot join a call before CallClient is initialized on the client.");
      }
      setError(null);
      await client.join(options);
    },
    [client]
  );
  const leave = useCallback(async () => {
    if (!client) return;
    await client.leave();
  }, [client]);
  return { state, roomId, localPeerId, error, join, leave };
}

// src/hooks/useLocalMedia.ts
import { useCallback as useCallback2, useEffect as useEffect3, useState as useState2 } from "react";
function useLocalMedia() {
  const client = useCallClient();
  const [stream, setStream] = useState2(() => client?.media.localStream ?? null);
  const [audioEnabled, setAudioState] = useState2(() => client?.media.audioEnabled ?? false);
  const [videoEnabled, setVideoState] = useState2(() => client?.media.videoEnabled ?? false);
  useEffect3(() => {
    if (!client) return;
    setStream(client.media.localStream);
    setAudioState(client.media.audioEnabled);
    setVideoState(client.media.videoEnabled);
    const unsubStream = client.on("localStreamUpdated", (nextStream) => {
      setStream(nextStream);
      setAudioState(client.media.audioEnabled);
      setVideoState(client.media.videoEnabled);
    });
    const unsubMute = client.media.on("muteStateChanged", ({ audioEnabled: a, videoEnabled: v }) => {
      setAudioState(a);
      setVideoState(v);
    });
    const unsubParticipant = client.on("participantUpdated", (p) => {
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
  const toggleAudio = useCallback2(() => {
    if (!client) return false;
    return client.toggleAudio();
  }, [client]);
  const toggleVideo = useCallback2(() => {
    if (!client) return false;
    return client.toggleVideo();
  }, [client]);
  const setAudioEnabled = useCallback2(
    (enabled) => {
      if (!client) return false;
      return client.setAudioEnabled(enabled);
    },
    [client]
  );
  const setVideoEnabled = useCallback2(
    (enabled) => {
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
    setVideoEnabled
  };
}

// src/hooks/useMediaDevices.ts
import { useCallback as useCallback3, useEffect as useEffect4, useMemo, useState as useState3 } from "react";
var EMPTY_SELECTED = {
  audioInputId: null,
  videoInputId: null,
  audioOutputId: null
};
function useMediaDevices() {
  const client = useCallClient();
  const [devices, setDevices] = useState3(
    () => client?.media.availableDevices ?? []
  );
  const [selectedDevices, setSelectedDevices] = useState3(
    () => client?.getSelectedDevices() ?? EMPTY_SELECTED
  );
  useEffect4(() => {
    if (!client) return;
    setDevices(client.media.availableDevices);
    setSelectedDevices(client.getSelectedDevices());
    const unsubDevices = client.on("devicesChanged", setDevices);
    const unsubSelected = client.on("selectedDevicesChanged", setSelectedDevices);
    return () => {
      unsubDevices();
      unsubSelected();
    };
  }, [client]);
  const audioInputs = useMemo(
    () => devices.filter((d) => d.kind === "audioinput"),
    [devices]
  );
  const videoInputs = useMemo(
    () => devices.filter((d) => d.kind === "videoinput"),
    [devices]
  );
  const audioOutputs = useMemo(
    () => devices.filter((d) => d.kind === "audiooutput"),
    [devices]
  );
  const refreshDevices = useCallback3(async () => {
    if (!client) return [];
    return client.getDevices();
  }, [client]);
  const switchAudioInput = useCallback3(
    async (deviceId) => {
      if (!client) return;
      await client.switchAudioInput(deviceId);
    },
    [client]
  );
  const switchVideoInput = useCallback3(
    async (deviceId) => {
      if (!client) return;
      await client.switchVideoInput(deviceId);
    },
    [client]
  );
  const setAudioOutput = useCallback3(
    (deviceId) => {
      if (!client) return;
      client.setAudioOutput(deviceId);
    },
    [client]
  );
  return {
    devices,
    audioInputs,
    videoInputs,
    audioOutputs,
    selectedDevices,
    refreshDevices,
    switchAudioInput,
    switchVideoInput,
    setAudioOutput
  };
}

// src/hooks/useParticipants.ts
import { useEffect as useEffect5, useMemo as useMemo2, useState as useState4 } from "react";
function useParticipants() {
  const client = useCallClient();
  const [participants, setParticipants] = useState4(
    () => client?.getParticipants() ?? []
  );
  useEffect5(() => {
    if (!client) return;
    const sync = () => setParticipants(client.getParticipants());
    sync();
    const unsubs = [
      client.on("participantJoined", sync),
      client.on("participantUpdated", sync),
      client.on("participantLeft", sync),
      client.on("stateChange", sync)
    ];
    return () => {
      unsubs.forEach((u) => u());
    };
  }, [client]);
  const localParticipant = useMemo2(
    () => participants.find((p) => p.isLocal) ?? null,
    [participants]
  );
  const remoteParticipants = useMemo2(
    () => participants.filter((p) => !p.isLocal),
    [participants]
  );
  return { participants, localParticipant, remoteParticipants };
}
function useParticipant(peerId) {
  const { participants } = useParticipants();
  return useMemo2(
    () => participants.find((p) => p.id === peerId) ?? null,
    [participants, peerId]
  );
}

// src/components/VideoView.tsx
import { useEffect as useEffect6, useRef as useRef2 } from "react";
import { jsx as jsx2 } from "react/jsx-runtime";
function VideoView({
  participant,
  stream: streamProp,
  mirror,
  audioOutputId,
  muted,
  autoPlay = true,
  playsInline = true,
  style,
  ...rest
}) {
  const videoRef = useRef2(null);
  const { selectedDevices } = useMediaDevices();
  const resolvedStream = streamProp ?? participant?.stream ?? null;
  const isLocal = participant?.isLocal ?? false;
  const shouldMirror = mirror ?? isLocal;
  const shouldMute = muted ?? isLocal;
  const sinkId = audioOutputId ?? selectedDevices.audioOutputId;
  useEffect6(() => {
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
  useEffect6(() => {
    const el = videoRef.current;
    if (!el || !sinkId || shouldMute || typeof el.setSinkId !== "function") return;
    void el.setSinkId(sinkId).catch(() => {
    });
  }, [sinkId, shouldMute]);
  return /* @__PURE__ */ jsx2(
    "video",
    {
      ref: videoRef,
      autoPlay,
      playsInline,
      muted: shouldMute,
      style: {
        transform: shouldMirror ? "scaleX(-1)" : void 0,
        ...style
      },
      ...rest
    }
  );
}

// src/components/AudioView.tsx
import { useEffect as useEffect7, useRef as useRef3 } from "react";
import { jsx as jsx3 } from "react/jsx-runtime";
function AudioView({
  participant,
  stream: streamProp,
  audioOutputId,
  muted,
  autoPlay = true,
  ...rest
}) {
  const audioRef = useRef3(null);
  const { selectedDevices } = useMediaDevices();
  const resolvedStream = streamProp ?? participant?.stream ?? null;
  const isLocal = participant?.isLocal ?? false;
  const shouldMute = muted ?? isLocal;
  const sinkId = audioOutputId ?? selectedDevices.audioOutputId;
  useEffect7(() => {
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
  useEffect7(() => {
    const el = audioRef.current;
    if (!el || !sinkId || shouldMute || typeof el.setSinkId !== "function") return;
    void el.setSinkId(sinkId).catch(() => {
    });
  }, [sinkId, shouldMute]);
  return /* @__PURE__ */ jsx3("audio", { ref: audioRef, autoPlay, muted: shouldMute, ...rest });
}
export {
  AudioView,
  CallProvider,
  VideoView,
  useCall,
  useCallClient,
  useLocalMedia,
  useMediaDevices,
  useParticipant,
  useParticipants,
  useRequiredCallClient
};
//# sourceMappingURL=index.mjs.map