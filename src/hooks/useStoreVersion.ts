import { useEffect, useState } from 'react';
import { grievanceStore } from '../services/grievanceStore';

/** Subscribes a React component to live updates in GrievanceStore */
export function useStoreVersion(): number {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    return grievanceStore.subscribe(() => setVersion((v) => v + 1));
  }, []);
  return version;
}
