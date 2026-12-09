import type { EntityId } from '@kadro/core';
import { selectActivePage, useEditorStore } from '@kadro/engine';
import { EdgeInspector } from './EdgeInspector';
import { MultiSelectionInspector } from './MultiSelectionInspector';
import { NodeInspector } from './NodeInspector';
import { PageInspector } from './PageInspector';

interface RightInspectorProps {
  onFocusNode: (nodeId: EntityId) => void;
}

export function RightInspector({ onFocusNode }: RightInspectorProps) {
  const page = useEditorStore(selectActivePage);
  const selectedNodeIds = useEditorStore((state) => state.selectedNodeIds);
  const selectedEdgeIds = useEditorStore((state) => state.selectedEdgeIds);
  if (!page) return null;

  const selectedNode = selectedNodeIds.length === 1
    ? page.nodes.find((node) => node.id === selectedNodeIds[0]) ?? null
    : null;
  const selectedEdge = selectedEdgeIds.length === 1
    ? page.edges.find((edge) => edge.id === selectedEdgeIds[0]) ?? null
    : null;

  return (
    <aside aria-label="Inspetor de propriedades" className="w-72 shrink-0 overflow-y-auto border-l p-3 text-xs" style={{ backgroundColor: 'var(--kadro-surface)', borderColor: 'var(--kadro-border)', color: 'var(--kadro-text)' }}>
      {selectedNodeIds.length > 1 ? (
        <MultiSelectionInspector count={selectedNodeIds.length} />
      ) : selectedNode ? (
        <NodeInspector key={selectedNode.id} node={selectedNode} />
      ) : selectedEdge ? (
        <EdgeInspector edge={selectedEdge} page={page} />
      ) : (
        <PageInspector page={page} onFocusNode={onFocusNode} />
      )}
    </aside>
  );
}
