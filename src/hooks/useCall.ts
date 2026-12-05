'use client';

import { useCallback, useEffect, useState } from 'react';
import type { CallState, JoinOptions } from '@peterchijioke/callkit-core';
import { useCallClient } from '../context';

export interface UseCallResult {
  state: CallState;
  roomId: string | null;
  localPeerId: string | null;
  error: Error | null;
  join: (options: JoinOptions) => Promise<void>;
  leave: () => Promise<void>;
}

export function useCall(): UseCallResult {
  const client = useCallClient();
  const [state, setState] = useState<CallState>(() => client?.state ?? 'idle');
  const [roomId, setRoomId] = useState<string | null>(() => client?.roomId ?? null);
  const [localPeerId, setLocalPeerId] = useState<string | null>(() => client?.localPeerId ?? null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!client) return;
    setState(client.state);
    setRoomId(client.roomId);
    setLocalPeerId(client.localPeerId);

    const unsubState = client.on('stateChange', (next) => {
      setState(next);
      setRoomId(client.roomId);
      setLocalPeerId(client.localPeerId);
    });
    const unsubError = client.on('error', (err) => setError(err));

    return () => {
      unsubState();
      unsubError();
    };
  }, [client]);

  const join = useCallback(
    async (options: JoinOptions) => {
      if (!client) {
        throw new Error('Cannot join a call before CallClient is initialized on the client.');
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
