import { Platform, AppState, AppStateStatus } from 'react-native';
import { useState, useEffect, useRef } from 'react';

interface NetworkState {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  type: string;
}

export function useNetworkStatus() {
  const [state, setState] = useState<NetworkState>({
    isConnected: true,
    isInternetReachable: true,
    type: 'unknown',
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const checkConnection = async () => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const response = await fetch('https://clients3.google.com/generate_204', {
        method: 'HEAD',
        signal: controller.signal,
      });
      clearTimeout(timeout);
      setState({
        isConnected: response.ok,
        isInternetReachable: response.ok,
        type: 'wifi',
      });
    } catch {
      setState((prev) => ({
        ...prev,
        isConnected: false,
        isInternetReachable: false,
      }));
    }
  };

  useEffect(() => {
    checkConnection();
    intervalRef.current = setInterval(checkConnection, 30_000);

    const handleAppState = (nextState: AppStateStatus) => {
      if (nextState === 'active') checkConnection();
    };
    const sub = AppState.addEventListener('change', handleAppState);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      sub.remove();
    };
  }, []);

  return state;
}
