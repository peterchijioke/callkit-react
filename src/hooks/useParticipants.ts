'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Participant } from '@peterchijioke/callkit-core';
import { useCallClient } from '../context';

export interface UseParticipantsResult {
  participants: Participant[];
  localParticipant: Participant | null;
  remoteParticipants: Participant[];
}

export function useParticipants(): UseParticipantsResult {
  const client = useCallClient();
  const [participants, setParticipants] = useState<Participant[]>(
    () => client?.getParticipants() ?? []
  );

  useEffect(() => {
    if (!client) return;
    const sync = () => setParticipants(client.getParticipants());
    sync();

    const unsubs = [
      client.on('participantJoined', sync),
      client.on('participantUpdated', sync),
      client.on('participantLeft', sync),
      client.on('stateChange', sync),
    ];
    return () => {
      unsubs.forEach((u) => u());
    };
  }, [client]);

  const localParticipant = useMemo(
    () => participants.find((p) => p.isLocal) ?? null,
    [participants]
  );

  const remoteParticipants = useMemo(
    () => participants.filter((p) => !p.isLocal),
    [participants]
  );

  return { participants, localParticipant, remoteParticipants };
}

export function useParticipant(peerId: string): Participant | null {
  const { participants } = useParticipants();
  return useMemo(
    () => participants.find((p) => p.id === peerId) ?? null,
    [participants, peerId]
  );
}
