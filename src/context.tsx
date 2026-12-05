'use client';

import React, { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import {
  CallClient,
  WebSocketSignalingAdapter,
  type IceServerConfig,
  type MediaTransport,
  type SignalingAdapter,
} from '@peterchijioke/callkit-core';

export interface CallProviderProps {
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

const CallContext = createContext<CallClient | null>(null);

export function CallProvider({
  client: externalClient,
  signalingUrl,
  signaling,
  transport,
  iceServers,
  children,
}: CallProviderProps): React.ReactElement {
  const ownedClientRef = useRef<CallClient | null>(null);

  const client = useMemo<CallClient | null>(() => {
    if (externalClient) {
      return externalClient;
    }
    // SSR guard: never instantiate WebRTC/WebSocket clients on the server
    if (typeof window === 'undefined') {
      return null;
    }
    const adapter =
      signaling ??
      (signalingUrl ? new WebSocketSignalingAdapter({ url: signalingUrl }) : null);
    if (!adapter) {
      throw new Error(
        'CallProvider requires either `client`, `signaling`, or `signalingUrl` prop.'
      );
    }
    const created = new CallClient({
      signaling: adapter,
      transport,
      iceServers,
    });
    ownedClientRef.current = created;
    return created;
  }, [externalClient, signaling, signalingUrl, transport, iceServers]);

  useEffect(() => {
    const owned = ownedClientRef.current;
    return () => {
      if (owned && !externalClient) {
        void owned.destroy();
        ownedClientRef.current = null;
      }
    };
  }, [client, externalClient]);

  return <CallContext.Provider value={client}>{children}</CallContext.Provider>;
}

export function useCallClient(): CallClient | null {
  return useContext(CallContext);
}

export function useRequiredCallClient(): CallClient {
  const client = useContext(CallContext);
  if (!client) {
    throw new Error('CallKit hooks must be used inside a <CallProvider> on the client.');
  }
  return client;
}
