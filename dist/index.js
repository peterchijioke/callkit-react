'use client';
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  AudioView: () => AudioView,
  CallProvider: () => CallProvider,
  VideoView: () => VideoView,
  useCall: () => useCall,
  useCallClient: () => useCallClient,
  useLocalMedia: () => useLocalMedia,
  useMediaDevices: () => useMediaDevices,
  useParticipant: () => useParticipant,
  useParticipants: () => useParticipants,
  useRequiredCallClient: () => useRequiredCallClient
});
module.exports = __toCommonJS(index_exports);

// src/context.tsx
var import_react = __toESM(require("react"));
var import_callkit_core = require("@peterchijioke/callkit-core");
var import_jsx_runtime = require("react/jsx-runtime");
var CallContext = (0, import_react.createContext)(null);
function CallProvider({
  client: externalClient,
  signalingUrl,
  signaling,
  transport,
  iceServers,
  children
}) {
  const [managedClient, setManagedClient] = import_react.default.useState(null);
  const iceServersRef = (0, import_react.useRef)(iceServers);
  iceServersRef.current = iceServers;
  const iceServersKey = iceServers ? JSON.stringify(iceServers) : "";
  (0, import_react.useEffect)(() => {
    if (externalClient) {
      setManagedClient(null);
      return;
    }
    if (typeof window === "undefined") {
      return;
    }
    const adapter = signaling ?? (signalingUrl ? new import_callkit_core.WebSocketSignalingAdapter({ url: signalingUrl }) : null);
    if (!adapter) {
      throw new Error(
        "CallProvider requires either `client`, `signaling`, or `signalingUrl` prop."
      );
    }
    const created = new import_callkit_core.CallClient({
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
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CallContext.Provider, { value: client, children });
}
function useCallClient() {
  return (0, import_react.useContext)(CallContext);
}
function useRequiredCallClient() {
  const client = (0, import_react.useContext)(CallContext);
  if (!client) {
    throw new Error("CallKit hooks must be used inside a <CallProvider> on the client.");
  }
  return client;
}

// src/hooks/useCall.ts
var import_react2 = require("react");
function useCall() {
  const client = useCallClient();
  const [state, setState] = (0, import_react2.useState)(() => client?.state ?? "idle");
  const [roomId, setRoomId] = (0, import_react2.useState)(() => client?.roomId ?? null);
  const [localPeerId, setLocalPeerId] = (0, import_react2.useState)(() => client?.localPeerId ?? null);
  const [error, setError] = (0, import_react2.useState)(null);
  (0, import_react2.useEffect)(() => {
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
  const join = (0, import_react2.useCallback)(
    async (options) => {
      if (!client) {
        throw new Error("Cannot join a call before CallClient is initialized on the client.");
      }
      setError(null);
      await client.join(options);
    },
    [client]
  );
  const leave = (0, import_react2.useCallback)(async () => {
    if (!client) return;
    await client.leave();
  }, [client]);
  return { state, roomId, localPeerId, error, join, leave };
}

// src/hooks/useLocalMedia.ts
var import_react3 = require("react");
function useLocalMedia() {
  const client = useCallClient();
  const [stream, setStream] = (0, import_react3.useState)(() => client?.media.localStream ?? null);
  const [audioEnabled, setAudioState] = (0, import_react3.useState)(() => client?.media.audioEnabled ?? false);
  const [videoEnabled, setVideoState] = (0, import_react3.useState)(() => client?.media.videoEnabled ?? false);
  (0, import_react3.useEffect)(() => {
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
  const toggleAudio = (0, import_react3.useCallback)(() => {
    if (!client) return false;
    return client.toggleAudio();
  }, [client]);
  const toggleVideo = (0, import_react3.useCallback)(() => {
    if (!client) return false;
    return client.toggleVideo();
  }, [client]);
  const setAudioEnabled = (0, import_react3.useCallback)(
    (enabled) => {
      if (!client) return false;
      return client.setAudioEnabled(enabled);
    },
    [client]
  );
  const setVideoEnabled = (0, import_react3.useCallback)(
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
var import_react4 = require("react");
var EMPTY_SELECTED = {
  audioInputId: null,
  videoInputId: null,
  audioOutputId: null
};
function useMediaDevices() {
  const client = useCallClient();
  const [devices, setDevices] = (0, import_react4.useState)(
    () => client?.media.availableDevices ?? []
  );
  const [selectedDevices, setSelectedDevices] = (0, import_react4.useState)(
    () => client?.getSelectedDevices() ?? EMPTY_SELECTED
  );
  (0, import_react4.useEffect)(() => {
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
  const audioInputs = (0, import_react4.useMemo)(
    () => devices.filter((d) => d.kind === "audioinput"),
    [devices]
  );
  const videoInputs = (0, import_react4.useMemo)(
    () => devices.filter((d) => d.kind === "videoinput"),
    [devices]
  );
  const audioOutputs = (0, import_react4.useMemo)(
    () => devices.filter((d) => d.kind === "audiooutput"),
    [devices]
  );
  const refreshDevices = (0, import_react4.useCallback)(async () => {
    if (!client) return [];
    return client.getDevices();
  }, [client]);
  const switchAudioInput = (0, import_react4.useCallback)(
    async (deviceId) => {
      if (!client) return;
      await client.switchAudioInput(deviceId);
    },
    [client]
  );
  const switchVideoInput = (0, import_react4.useCallback)(
    async (deviceId) => {
      if (!client) return;
      await client.switchVideoInput(deviceId);
    },
    [client]
  );
  const setAudioOutput = (0, import_react4.useCallback)(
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
var import_react5 = require("react");
function useParticipants() {
  const client = useCallClient();
  const [participants, setParticipants] = (0, import_react5.useState)(
    () => client?.getParticipants() ?? []
  );
  (0, import_react5.useEffect)(() => {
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
  const localParticipant = (0, import_react5.useMemo)(
    () => participants.find((p) => p.isLocal) ?? null,
    [participants]
  );
  const remoteParticipants = (0, import_react5.useMemo)(
    () => participants.filter((p) => !p.isLocal),
    [participants]
  );
  return { participants, localParticipant, remoteParticipants };
}
function useParticipant(peerId) {
  const { participants } = useParticipants();
  return (0, import_react5.useMemo)(
    () => participants.find((p) => p.id === peerId) ?? null,
    [participants, peerId]
  );
}

// src/components/VideoView.tsx
var import_react6 = require("react");
var import_jsx_runtime2 = require("react/jsx-runtime");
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
  const videoRef = (0, import_react6.useRef)(null);
  const { selectedDevices } = useMediaDevices();
  const resolvedStream = streamProp ?? participant?.stream ?? null;
  const isLocal = participant?.isLocal ?? false;
  const shouldMirror = mirror ?? isLocal;
  const shouldMute = muted ?? isLocal;
  const sinkId = audioOutputId ?? selectedDevices.audioOutputId;
  (0, import_react6.useEffect)(() => {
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
  (0, import_react6.useEffect)(() => {
    const el = videoRef.current;
    if (!el || !sinkId || shouldMute || typeof el.setSinkId !== "function") return;
    void el.setSinkId(sinkId).catch(() => {
    });
  }, [sinkId, shouldMute]);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
var import_react7 = require("react");
var import_jsx_runtime3 = require("react/jsx-runtime");
function AudioView({
  participant,
  stream: streamProp,
  audioOutputId,
  muted,
  autoPlay = true,
  ...rest
}) {
  const audioRef = (0, import_react7.useRef)(null);
  const { selectedDevices } = useMediaDevices();
  const resolvedStream = streamProp ?? participant?.stream ?? null;
  const isLocal = participant?.isLocal ?? false;
  const shouldMute = muted ?? isLocal;
  const sinkId = audioOutputId ?? selectedDevices.audioOutputId;
  (0, import_react7.useEffect)(() => {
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
  (0, import_react7.useEffect)(() => {
    const el = audioRef.current;
    if (!el || !sinkId || shouldMute || typeof el.setSinkId !== "function") return;
    void el.setSinkId(sinkId).catch(() => {
    });
  }, [sinkId, shouldMute]);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("audio", { ref: audioRef, autoPlay, muted: shouldMute, ...rest });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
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
});
//# sourceMappingURL=index.js.map