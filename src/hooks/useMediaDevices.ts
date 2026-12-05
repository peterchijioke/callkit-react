'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CallDeviceInfo, SelectedDevices } from '@peterchijioke/callkit-core';
import { useCallClient } from '../context';

export interface UseMediaDevicesResult {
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

const EMPTY_SELECTED: SelectedDevices = {
  audioInputId: null,
  videoInputId: null,
  audioOutputId: null,
};

export function useMediaDevices(): UseMediaDevicesResult {
  const client = useCallClient();
  const [devices, setDevices] = useState<CallDeviceInfo[]>(
    () => client?.media.availableDevices ?? []
  );
  const [selectedDevices, setSelectedDevices] = useState<SelectedDevices>(
    () => client?.getSelectedDevices() ?? EMPTY_SELECTED
  );

  useEffect(() => {
    if (!client) return;
    setDevices(client.media.availableDevices);
    setSelectedDevices(client.getSelectedDevices());

    const unsubDevices = client.on('devicesChanged', setDevices);
    const unsubSelected = client.on('selectedDevicesChanged', setSelectedDevices);

    return () => {
      unsubDevices();
      unsubSelected();
    };
  }, [client]);

  const audioInputs = useMemo(
    () => devices.filter((d) => d.kind === 'audioinput'),
    [devices]
  );
  const videoInputs = useMemo(
    () => devices.filter((d) => d.kind === 'videoinput'),
    [devices]
  );
  const audioOutputs = useMemo(
    () => devices.filter((d) => d.kind === 'audiooutput'),
    [devices]
  );

  const refreshDevices = useCallback(async () => {
    if (!client) return [];
    return client.getDevices();
  }, [client]);

  const switchAudioInput = useCallback(
    async (deviceId: string) => {
      if (!client) return;
      await client.switchAudioInput(deviceId);
    },
    [client]
  );

  const switchVideoInput = useCallback(
    async (deviceId: string) => {
      if (!client) return;
      await client.switchVideoInput(deviceId);
    },
    [client]
  );

  const setAudioOutput = useCallback(
    (deviceId: string) => {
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
    setAudioOutput,
  };
}
