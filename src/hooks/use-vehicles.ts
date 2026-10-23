import { useEffect, useState } from 'react';

import { parseVehicles, Vehicle } from '@/lib/vehicles';

type VehiclesState = {
  vehicles: Vehicle[];
  loading: boolean;
  error: string | undefined;
};

export function useVehicles(): VehiclesState {
  const configuredBaseUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  const [state, setState] = useState<VehiclesState>({
    vehicles: [],
    loading: true,
    error: undefined,
  });

  useEffect(() => {
    if (!configuredBaseUrl) return;

    const controller = new AbortController();
    const endpoint = `${configuredBaseUrl.replace(/\/+$/, '')}/api/vehicles`;

    async function loadVehicles() {
      try {
        const response = await fetch(endpoint, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Vehicle service returned HTTP ${response.status}.`);
        }

        const payload: unknown = await response.json();
        setState({ vehicles: parseVehicles(payload), loading: false, error: undefined });
      } catch (error) {
        if (controller.signal.aborted) return;
        setState({
          vehicles: [],
          loading: false,
          error:
            error instanceof Error
              ? error.message
              : 'Unable to load vehicles. Please try again later.',
        });
      }
    }

    void loadVehicles();
    return () => controller.abort();
  }, [configuredBaseUrl]);

  return state;
}
