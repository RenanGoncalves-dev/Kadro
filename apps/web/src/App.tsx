import { useMemo } from 'react';
import { IndexedDbStorageAdapter } from '@kadro/storage';
import { KadroWorkspace } from '@kadro/ui';

export function App() {
  const storage = useMemo(() => new IndexedDbStorageAdapter(), []);
  return <KadroWorkspace storage={storage} />;
}
