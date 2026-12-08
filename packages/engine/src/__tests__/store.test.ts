import { describe, expect, it } from 'vitest';
import { computeEdgePath, computeSmartGuides, createDefaultDocument } from '@kadro/core';
import { selectActivePage, useEditorStore } from '../store';

describe('@kadro/engine — EditorStore (Fase 1 & Fase 2)', () => {
  it('loads document, adds nodes, supports undo/redo and page management', () => {
    const doc = createDefaultDocument('proj_1', 'Diagrama Teste');
    useEditorStore.getState().loadDocument(doc);

    expect(selectActivePage(useEditorStore.getState())?.nodes).toHaveLength(0);

    const created = useEditorStore.getState().addNode('rectangle', { x: 100, y: 120 });
    expect(created).not.toBeNull();
    expect(selectActivePage(useEditorStore.getState())?.nodes).toHaveLength(1);
    expect(useEditorStore.getState().canUndo).toBe(true);

    useEditorStore.getState().undo();
    expect(selectActivePage(useEditorStore.getState())?.nodes).toHaveLength(0);
    expect(useEditorStore.getState().canRedo).toBe(true);

    useEditorStore.getState().redo();
    expect(selectActivePage(useEditorStore.getState())?.nodes).toHaveLength(1);

    useEditorStore.getState().addPage('Segunda Página');
    expect(useEditorStore.getState().document?.pages).toHaveLength(2);
    expect(selectActivePage(useEditorStore.getState())?.name).toBe('Segunda Página');
  });

  it('connects nodes with edges, copies/pastes, groups, aligns and distributes', () => {
    const doc = createDefaultDocument('proj_1', 'Editor Completo');
    useEditorStore.getState().loadDocument(doc);

    const n1 = useEditorStore.getState().addNode('rectangle', { x: 0, y: 0 })!;
    const n2 = useEditorStore.getState().addNode('rectangle', { x: 100, y: 60 })!;
    const n3 = useEditorStore.getState().addNode('rectangle', { x: 400, y: 120 })!;

    const edge = useEditorStore.getState().addEdge(n1.id, n2.id);
    expect(edge).not.toBeNull();
    const path = computeEdgePath(edge!, n1, n2);
    expect(path.svgPath).toContain('M ');

    // Align top
    useEditorStore.getState().selectNodes([n1.id, n2.id, n3.id]);
    useEditorStore.getState().alignSelected('top');
    const aligned = selectActivePage(useEditorStore.getState())!.nodes;
    expect(aligned.every((n) => n.geometry.y === 0)).toBe(true);

    // Distribute horizontally
    useEditorStore.getState().selectNodes([n1.id, n2.id, n3.id]);
    useEditorStore.getState().distributeSelected('horizontal');
    const dist = selectActivePage(useEditorStore.getState())!.nodes;
    expect(dist[1]!.geometry.x).toBe(200);

    // Group & expand selection
    useEditorStore.getState().selectNodes([n1.id, n2.id]);
    useEditorStore.getState().groupSelected();
    useEditorStore.getState().selectNodes([n1.id]);
    expect(useEditorStore.getState().selectedNodeIds).toHaveLength(2);

    // Duplicate
    useEditorStore.getState().duplicateSelected();
    expect(selectActivePage(useEditorStore.getState())!.nodes).toHaveLength(5);

    // Smart guides
    const guides = computeSmartGuides(
      { x: 2, y: 200, width: 160, height: 80 },
      [n1],
      6
    );
    expect(guides.guides.some((g) => g.orientation === 'vertical' && g.position === 0)).toBe(true);
  });

  it('manages layers, comments and version snapshots', () => {
    const doc = createDefaultDocument('proj_1', 'Camadas & Versões');
    useEditorStore.getState().loadDocument(doc);

    useEditorStore.getState().addLayer('Anotações');
    expect(selectActivePage(useEditorStore.getState())?.layers).toHaveLength(2);

    const n1 = useEditorStore.getState().addNode('db-table', { x: 40, y: 40 })!;
    useEditorStore.getState().addNodeComment(n1.id, 'Revisar índice composto');
    const updatedNode = selectActivePage(useEditorStore.getState())!.nodes[0]!;
    expect(updatedNode.comments).toHaveLength(1);

    useEditorStore.getState().createSnapshot('v1.0');
    useEditorStore.getState().addNode('rectangle', { x: 300, y: 40 });
    expect(selectActivePage(useEditorStore.getState())?.nodes).toHaveLength(2);

    const snapId = useEditorStore.getState().document!.snapshots![0]!.id;
    useEditorStore.getState().restoreSnapshot(snapId);
    expect(selectActivePage(useEditorStore.getState())?.nodes).toHaveLength(1);
  });
});
