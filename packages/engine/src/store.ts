import { create } from 'zustand';
import {
  HistoryManager,
  clampZoom,
  createDefaultLayer,
  createDefaultPage,
  createEdge,
  createId,
  createNode,
  getNodesBoundingBox,
  nowIso,
  snapPoint,
  zoomAroundPoint,
  type AnchorSide,
  type DiagramEdge,
  type DiagramNode,
  type DiagramPage,
  type EntityId,
  type GridSettings,
  type KadroDocument,
  type NodeGeometry,
  type NodeShapeType,
  type Point,
  type SmartGuide,
  type ViewportState,
} from '@kadro/core';

export type EditorTool = 'select' | 'pan' | 'connect';
export type AlignDirection = 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom';

export interface EditorState {
  document: KadroDocument | null;
  selectedNodeIds: EntityId[];
  selectedEdgeIds: EntityId[];
  activeTool: EditorTool;
  cursorWorld: Point;
  smartGuides: SmartGuide[];
  clipboard: { nodes: DiagramNode[]; edges: DiagramEdge[] } | null;
  canUndo: boolean;
  canRedo: boolean;
  dirty: boolean;
  lastSavedAt: string | null;

  // Document & Page
  loadDocument: (doc: KadroDocument) => void;
  renameDocument: (name: string) => void;
  setActivePage: (pageId: EntityId) => void;
  addPage: (name?: string) => void;
  renamePage: (pageId: EntityId, name: string) => void;
  deletePage: (pageId: EntityId) => void;
  markSaved: () => void;

  // Layers
  addLayer: (name?: string) => void;
  toggleLayerVisibility: (layerId: EntityId) => void;
  toggleLayerLock: (layerId: EntityId) => void;
  deleteLayer: (layerId: EntityId) => void;

  // Tool, Cursor & Guides
  setActiveTool: (tool: EditorTool) => void;
  setCursorWorld: (point: Point) => void;
  setSmartGuides: (guides: SmartGuide[]) => void;

  // Viewport & Grid
  setViewport: (viewport: ViewportState) => void;
  panBy: (dx: number, dy: number) => void;
  zoomAtPoint: (screenPoint: Point, nextZoom: number) => void;
  zoomByFactor: (factor: number, viewportCenter: Point) => void;
  resetViewport: () => void;
  fitToContent: (containerWidth: number, containerHeight: number) => void;
  focusNode: (nodeId: EntityId, containerWidth: number, containerHeight: number) => void;
  updateGridSettings: (partial: Partial<GridSettings>) => void;

  // Nodes, Edges & Selection
  addNode: (type: NodeShapeType, worldPos?: Point) => DiagramNode | null;
  insertTemplateNodes: (nodes: DiagramNode[], edges: DiagramEdge[], label?: string) => void;
  replaceActivePageGraph: (nodes: DiagramNode[], edges: DiagramEdge[], label?: string) => void;
  addEdge: (
    sourceNodeId: EntityId,
    targetNodeId: EntityId,
    sourceAnchor?: AnchorSide,
    targetAnchor?: AnchorSide
  ) => DiagramEdge | null;
  selectNodes: (ids: EntityId[]) => void;
  selectEdges: (ids: EntityId[]) => void;
  selectAll: () => void;
  clearSelection: () => void;
  updateNode: (
    nodeId: EntityId,
    updater: (node: DiagramNode) => DiagramNode,
    historyLabel?: string
  ) => void;
  updateEdge: (
    edgeId: EntityId,
    updater: (edge: DiagramEdge) => DiagramEdge,
    historyLabel?: string
  ) => void;
  moveNodesTransient: (positions: Record<EntityId, Point>) => void;
  updateNodeGeometryTransient: (nodeId: EntityId, geometry: NodeGeometry) => void;
  commitNodesSnapshot: (beforePages: DiagramPage[], label: string) => void;
  deleteSelectedNodes: () => void;

  // Clipboard, Grouping, Alignment
  copySelected: () => void;
  pasteClipboard: () => void;
  duplicateSelected: () => void;
  groupSelected: () => void;
  ungroupSelected: () => void;
  alignSelected: (direction: AlignDirection) => void;
  distributeSelected: (axis: 'horizontal' | 'vertical') => void;

  // Comments & Version Snapshots
  addNodeComment: (nodeId: EntityId, text: string, author?: string) => void;
  toggleCommentResolved: (nodeId: EntityId, commentId: EntityId) => void;
  createSnapshot: (name: string) => void;
  restoreSnapshot: (snapshotId: EntityId) => void;

  // History
  undo: () => void;
  redo: () => void;
}

const history = new HistoryManager<DiagramPage[]>(100);

function getActivePageFromDoc(doc: KadroDocument | null): DiagramPage | null {
  if (!doc) return null;
  return doc.pages.find((p) => p.id === doc.activePageId) ?? doc.pages[0] ?? null;
}

function updateActivePage(
  doc: KadroDocument,
  updater: (page: DiagramPage) => DiagramPage
): KadroDocument {
  return {
    ...doc,
    updatedAt: nowIso(),
    pages: doc.pages.map((p) => (p.id === doc.activePageId ? updater(p) : p)),
  };
}

export function selectActivePage(state: EditorState): DiagramPage | null {
  return getActivePageFromDoc(state.document);
}

export const useEditorStore = create<EditorState>((set, get) => ({
  document: null,
  selectedNodeIds: [],
  selectedEdgeIds: [],
  activeTool: 'select',
  cursorWorld: { x: 0, y: 0 },
  smartGuides: [],
  clipboard: null,
  canUndo: false,
  canRedo: false,
  dirty: false,
  lastSavedAt: null,

  loadDocument: (doc) => {
    history.clear();
    set({
      document: structuredClone(doc),
      selectedNodeIds: [],
      selectedEdgeIds: [],
      smartGuides: [],
      canUndo: false,
      canRedo: false,
      dirty: false,
      lastSavedAt: doc.updatedAt,
    });
  },

  renameDocument: (name) => {
    const doc = get().document;
    if (!doc || !name.trim()) return;
    set({
      document: { ...doc, name: name.trim(), updatedAt: nowIso() },
      dirty: true,
    });
  },

  setActivePage: (pageId) => {
    const doc = get().document;
    if (!doc || !doc.pages.some((p) => p.id === pageId)) return;
    set({
      document: { ...doc, activePageId: pageId },
      selectedNodeIds: [],
      selectedEdgeIds: [],
    });
  },

  addPage: (name) => {
    const doc = get().document;
    if (!doc) return;
    const before = structuredClone(doc.pages);
    const page = createDefaultPage(name ?? `Página ${doc.pages.length + 1}`);
    const nextPages = [...doc.pages, page];
    history.record('Adicionar página', before, structuredClone(nextPages));
    set({
      document: {
        ...doc,
        pages: nextPages,
        activePageId: page.id,
        updatedAt: nowIso(),
      },
      selectedNodeIds: [],
      selectedEdgeIds: [],
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },

  renamePage: (pageId, name) => {
    const doc = get().document;
    if (!doc || !name.trim()) return;
    const before = structuredClone(doc.pages);
    const nextPages = doc.pages.map((p) =>
      p.id === pageId ? { ...p, name: name.trim() } : p
    );
    history.record('Renomear página', before, structuredClone(nextPages));
    set({
      document: { ...doc, pages: nextPages, updatedAt: nowIso() },
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },

  deletePage: (pageId) => {
    const doc = get().document;
    if (!doc || doc.pages.length <= 1) return;
    const before = structuredClone(doc.pages);
    const nextPages = doc.pages.filter((p) => p.id !== pageId);
    const nextActiveId =
      doc.activePageId === pageId ? nextPages[0]!.id : doc.activePageId;
    history.record('Excluir página', before, structuredClone(nextPages));
    set({
      document: {
        ...doc,
        pages: nextPages,
        activePageId: nextActiveId,
        updatedAt: nowIso(),
      },
      selectedNodeIds: [],
      selectedEdgeIds: [],
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },

  markSaved: () => set({ dirty: false, lastSavedAt: nowIso() }),

  addLayer: (name) => {
    const doc = get().document;
    const page = getActivePageFromDoc(doc);
    if (!doc || !page) return;
    const before = structuredClone(doc.pages);
    const layer = createDefaultLayer(
      name ?? `Camada ${page.layers.length + 1}`,
      page.layers.length
    );
    const nextDoc = updateActivePage(doc, (p) => ({
      ...p,
      layers: [...p.layers, layer],
    }));
    history.record('Adicionar camada', before, structuredClone(nextDoc.pages));
    set({
      document: nextDoc,
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },

  toggleLayerVisibility: (layerId) => {
    const doc = get().document;
    if (!doc) return;
    set({
      document: updateActivePage(doc, (p) => ({
        ...p,
        layers: p.layers.map((l) =>
          l.id === layerId ? { ...l, visible: !l.visible } : l
        ),
      })),
      dirty: true,
    });
  },

  toggleLayerLock: (layerId) => {
    const doc = get().document;
    if (!doc) return;
    set({
      document: updateActivePage(doc, (p) => ({
        ...p,
        layers: p.layers.map((l) =>
          l.id === layerId ? { ...l, locked: !l.locked } : l
        ),
      })),
      dirty: true,
    });
  },

  deleteLayer: (layerId) => {
    const doc = get().document;
    const page = getActivePageFromDoc(doc);
    if (!doc || !page || page.layers.length <= 1) return;
    const fallback = page.layers.find((l) => l.id !== layerId);
    if (!fallback) return;
    const before = structuredClone(doc.pages);
    const nextDoc = updateActivePage(doc, (p) => ({
      ...p,
      layers: p.layers.filter((l) => l.id !== layerId),
      nodes: p.nodes.map((n) =>
        n.layerId === layerId ? { ...n, layerId: fallback.id } : n
      ),
      edges: p.edges.map((e) =>
        e.layerId === layerId ? { ...e, layerId: fallback.id } : e
      ),
    }));
    history.record('Excluir camada', before, structuredClone(nextDoc.pages));
    set({
      document: nextDoc,
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },

  setActiveTool: (tool) => set({ activeTool: tool }),
  setCursorWorld: (point) => set({ cursorWorld: point }),
  setSmartGuides: (guides) => set({ smartGuides: guides }),

  setViewport: (viewport) => {
    const doc = get().document;
    if (!doc) return;
    set({
      document: updateActivePage(doc, (page) => ({
        ...page,
        viewport: { ...viewport, zoom: clampZoom(viewport.zoom) },
      })),
    });
  },

  panBy: (dx, dy) => {
    const doc = get().document;
    if (!doc) return;
    set({
      document: updateActivePage(doc, (p) => ({
        ...p,
        viewport: { ...p.viewport, x: p.viewport.x + dx, y: p.viewport.y + dy },
      })),
    });
  },

  zoomAtPoint: (screenPoint, nextZoom) => {
    const doc = get().document;
    const page = getActivePageFromDoc(doc);
    if (!doc || !page) return;
    const updatedViewport = zoomAroundPoint(page.viewport, screenPoint, nextZoom);
    set({
      document: updateActivePage(doc, (p) => ({ ...p, viewport: updatedViewport })),
    });
  },

  zoomByFactor: (factor, viewportCenter) => {
    const page = getActivePageFromDoc(get().document);
    if (!page) return;
    get().zoomAtPoint(viewportCenter, page.viewport.zoom * factor);
  },

  resetViewport: () => {
    const doc = get().document;
    if (!doc) return;
    set({
      document: updateActivePage(doc, (p) => ({
        ...p,
        viewport: { x: 0, y: 0, zoom: 1 },
      })),
    });
  },

  fitToContent: (containerWidth, containerHeight) => {
    const doc = get().document;
    const page = getActivePageFromDoc(doc);
    if (!doc || !page) return;
    const box = getNodesBoundingBox(page.nodes);
    if (!box) {
      get().resetViewport();
      return;
    }
    const padding = 80;
    const scaleX = (containerWidth - padding * 2) / Math.max(box.width, 1);
    const scaleY = (containerHeight - padding * 2) / Math.max(box.height, 1);
    const zoom = clampZoom(Math.min(scaleX, scaleY, 1.5));
    const centerX = box.x + box.width / 2;
    const centerY = box.y + box.height / 2;
    set({
      document: updateActivePage(doc, (p) => ({
        ...p,
        viewport: {
          zoom,
          x: containerWidth / 2 - centerX * zoom,
          y: containerHeight / 2 - centerY * zoom,
        },
      })),
    });
  },

  focusNode: (nodeId, containerWidth, containerHeight) => {
    const doc = get().document;
    const page = getActivePageFromDoc(doc);
    if (!doc || !page) return;
    const node = page.nodes.find((n) => n.id === nodeId);
    if (!node) return;
    const zoom = Math.max(page.viewport.zoom, 1);
    const cx = node.geometry.x + node.geometry.width / 2;
    const cy = node.geometry.y + node.geometry.height / 2;
    set({
      document: updateActivePage(doc, (p) => ({
        ...p,
        viewport: {
          zoom,
          x: containerWidth / 2 - cx * zoom,
          y: containerHeight / 2 - cy * zoom,
        },
      })),
      selectedNodeIds: [nodeId],
      selectedEdgeIds: [],
    });
  },

  updateGridSettings: (partial) => {
    const doc = get().document;
    if (!doc) return;
    set({
      document: updateActivePage(doc, (p) => ({
        ...p,
        grid: { ...p.grid, ...partial },
      })),
      dirty: true,
    });
  },

  addNode: (type, worldPos) => {
    const doc = get().document;
    const page = getActivePageFromDoc(doc);
    if (!doc || !page) return null;

    const layerId = page.layers.find((l) => l.visible && !l.locked)?.id ?? page.layers[0]?.id;
    if (!layerId) return null;

    const rawPos = worldPos ?? {
      x: Math.round((-page.viewport.x + 260) / page.viewport.zoom + (page.nodes.length % 5) * 24),
      y: Math.round((-page.viewport.y + 180) / page.viewport.zoom + (page.nodes.length % 5) * 24),
    };
    const snapped = snapPoint(rawPos, page.grid.size, page.grid.snapToGrid);
    const node = createNode({
      type,
      x: snapped.x,
      y: snapped.y,
      layerId,
      zIndex: page.nodes.length,
    });

    const before = structuredClone(doc.pages);
    const nextDoc = updateActivePage(doc, (p) => ({
      ...p,
      nodes: [...p.nodes, node],
    }));
    history.record(`Adicionar ${node.label}`, before, structuredClone(nextDoc.pages));

    set({
      document: nextDoc,
      selectedNodeIds: [node.id],
      selectedEdgeIds: [],
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
    return node;
  },

  insertTemplateNodes: (nodes, edges, label = 'Inserir componente') => {
    const doc = get().document;
    const page = getActivePageFromDoc(doc);
    if (!doc || !page || nodes.length === 0) return;

    const layerId = page.layers[0]!.id;
    const idMap = new Map<EntityId, EntityId>();
    const clonedNodes = nodes.map((n, idx) => {
      const nextId = createId('node');
      idMap.set(n.id, nextId);
      return {
        ...structuredClone(n),
        id: nextId,
        layerId,
        zIndex: page.nodes.length + idx,
        geometry: {
          ...n.geometry,
          x: n.geometry.x + 40,
          y: n.geometry.y + 40,
        },
      };
    });
    const clonedEdges = edges
      .filter((e) => idMap.has(e.sourceNodeId) && idMap.has(e.targetNodeId))
      .map((e) => ({
        ...structuredClone(e),
        id: createId('edge'),
        layerId,
        sourceNodeId: idMap.get(e.sourceNodeId)!,
        targetNodeId: idMap.get(e.targetNodeId)!,
      }));

    const before = structuredClone(doc.pages);
    const nextDoc = updateActivePage(doc, (p) => ({
      ...p,
      nodes: [...p.nodes, ...clonedNodes],
      edges: [...p.edges, ...clonedEdges],
    }));
    history.record(label, before, structuredClone(nextDoc.pages));
    set({
      document: nextDoc,
      selectedNodeIds: clonedNodes.map((n) => n.id),
      selectedEdgeIds: [],
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },

  replaceActivePageGraph: (nodes, edges, label = 'Aplicar diagrama') => {
    const doc = get().document;
    const page = getActivePageFromDoc(doc);
    if (!doc || !page) return;
    const layerId = page.layers[0]!.id;
    const normalizedNodes = nodes.map((n, idx) => ({
      ...structuredClone(n),
      layerId,
      zIndex: idx,
    }));
    const normalizedEdges = edges.map((e) => ({
      ...structuredClone(e),
      layerId,
    }));
    const before = structuredClone(doc.pages);
    const nextDoc = updateActivePage(doc, (p) => ({
      ...p,
      nodes: normalizedNodes,
      edges: normalizedEdges,
    }));
    history.record(label, before, structuredClone(nextDoc.pages));
    set({
      document: nextDoc,
      selectedNodeIds: [],
      selectedEdgeIds: [],
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },

  addEdge: (sourceNodeId, targetNodeId, sourceAnchor, targetAnchor) => {
    const doc = get().document;
    const page = getActivePageFromDoc(doc);
    if (!doc || !page || sourceNodeId === targetNodeId) return null;
    const layerId = page.layers[0]?.id;
    if (!layerId) return null;

    const edge = createEdge({
      sourceNodeId,
      targetNodeId,
      layerId,
      sourceAnchor,
      targetAnchor,
    });

    const before = structuredClone(doc.pages);
    const nextDoc = updateActivePage(doc, (p) => ({
      ...p,
      edges: [...p.edges, edge],
    }));
    history.record('Conectar elementos', before, structuredClone(nextDoc.pages));
    set({
      document: nextDoc,
      selectedNodeIds: [],
      selectedEdgeIds: [edge.id],
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
    return edge;
  },

  selectNodes: (ids) => {
    const page = getActivePageFromDoc(get().document);
    if (!page) {
      set({ selectedNodeIds: ids, selectedEdgeIds: [] });
      return;
    }
    // Expand selection to include group siblings
    const groupIds = new Set<string>();
    for (const id of ids) {
      const node = page.nodes.find((n) => n.id === id);
      if (node?.groupId) groupIds.add(node.groupId);
    }
    const expanded = new Set(ids);
    if (groupIds.size > 0) {
      for (const n of page.nodes) {
        if (n.groupId && groupIds.has(n.groupId)) expanded.add(n.id);
      }
    }
    set({ selectedNodeIds: Array.from(expanded), selectedEdgeIds: [] });
  },

  selectEdges: (ids) => set({ selectedEdgeIds: ids, selectedNodeIds: [] }),

  selectAll: () => {
    const page = getActivePageFromDoc(get().document);
    if (!page) return;
    set({
      selectedNodeIds: page.nodes.map((n) => n.id),
      selectedEdgeIds: [],
    });
  },

  clearSelection: () => set({ selectedNodeIds: [], selectedEdgeIds: [] }),

  updateNode: (nodeId, updater, historyLabel = 'Atualizar elemento') => {
    const doc = get().document;
    if (!doc) return;
    const before = structuredClone(doc.pages);
    const nextDoc = updateActivePage(doc, (p) => ({
      ...p,
      nodes: p.nodes.map((n) => (n.id === nodeId ? updater(n) : n)),
    }));
    history.record(historyLabel, before, structuredClone(nextDoc.pages));
    set({
      document: nextDoc,
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },

  updateEdge: (edgeId, updater, historyLabel = 'Atualizar conector') => {
    const doc = get().document;
    if (!doc) return;
    const before = structuredClone(doc.pages);
    const nextDoc = updateActivePage(doc, (p) => ({
      ...p,
      edges: p.edges.map((e) => (e.id === edgeId ? updater(e) : e)),
    }));
    history.record(historyLabel, before, structuredClone(nextDoc.pages));
    set({
      document: nextDoc,
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },

  moveNodesTransient: (positions) => {
    const doc = get().document;
    if (!doc) return;
    set({
      document: updateActivePage(doc, (p) => ({
        ...p,
        nodes: p.nodes.map((n) => {
          const nextPos = positions[n.id];
          if (!nextPos || n.locked) return n;
          return {
            ...n,
            geometry: { ...n.geometry, x: nextPos.x, y: nextPos.y },
          };
        }),
      })),
    });
  },

  updateNodeGeometryTransient: (nodeId, geometry) => {
    const doc = get().document;
    if (!doc) return;
    set({
      document: updateActivePage(doc, (p) => ({
        ...p,
        nodes: p.nodes.map((n) =>
          n.id === nodeId && !n.locked ? { ...n, geometry } : n
        ),
      })),
    });
  },

  commitNodesSnapshot: (beforePages, label) => {
    const doc = get().document;
    if (!doc) return;
    history.record(label, beforePages, structuredClone(doc.pages));
    set({
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },

  deleteSelectedNodes: () => {
    const { document: doc, selectedNodeIds, selectedEdgeIds } = get();
    if (!doc || (selectedNodeIds.length === 0 && selectedEdgeIds.length === 0)) return;

    const selectedNodesSet = new Set(selectedNodeIds);
    const selectedEdgesSet = new Set(selectedEdgeIds);
    const before = structuredClone(doc.pages);
    const nextDoc = updateActivePage(doc, (p) => ({
      ...p,
      nodes: p.nodes.filter((n) => !selectedNodesSet.has(n.id) || n.locked),
      edges: p.edges.filter(
        (e) =>
          !selectedEdgesSet.has(e.id) &&
          !selectedNodesSet.has(e.sourceNodeId) &&
          !selectedNodesSet.has(e.targetNodeId)
      ),
    }));
    history.record('Excluir seleção', before, structuredClone(nextDoc.pages));
    set({
      document: nextDoc,
      selectedNodeIds: [],
      selectedEdgeIds: [],
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },

  copySelected: () => {
    const page = getActivePageFromDoc(get().document);
    const { selectedNodeIds } = get();
    if (!page || selectedNodeIds.length === 0) return;
    const selectedSet = new Set(selectedNodeIds);
    const nodes = page.nodes.filter((n) => selectedSet.has(n.id)).map((n) => structuredClone(n));
    const edges = page.edges
      .filter((e) => selectedSet.has(e.sourceNodeId) && selectedSet.has(e.targetNodeId))
      .map((e) => structuredClone(e));
    set({ clipboard: { nodes, edges } });
  },

  pasteClipboard: () => {
    const { clipboard } = get();
    if (!clipboard || clipboard.nodes.length === 0) return;
    get().insertTemplateNodes(clipboard.nodes, clipboard.edges, 'Colar elementos');
  },

  duplicateSelected: () => {
    get().copySelected();
    get().pasteClipboard();
  },

  groupSelected: () => {
    const { document: doc, selectedNodeIds } = get();
    if (!doc || selectedNodeIds.length < 2) return;
    const groupId = createId('grp');
    const selectedSet = new Set(selectedNodeIds);
    const before = structuredClone(doc.pages);
    const nextDoc = updateActivePage(doc, (p) => ({
      ...p,
      nodes: p.nodes.map((n) =>
        selectedSet.has(n.id) ? { ...n, groupId } : n
      ),
    }));
    history.record('Agrupar elementos', before, structuredClone(nextDoc.pages));
    set({
      document: nextDoc,
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },

  ungroupSelected: () => {
    const { document: doc, selectedNodeIds } = get();
    if (!doc || selectedNodeIds.length === 0) return;
    const selectedSet = new Set(selectedNodeIds);
    const before = structuredClone(doc.pages);
    const nextDoc = updateActivePage(doc, (p) => ({
      ...p,
      nodes: p.nodes.map((n) =>
        selectedSet.has(n.id) ? { ...n, groupId: undefined } : n
      ),
    }));
    history.record('Desagrupar elementos', before, structuredClone(nextDoc.pages));
    set({
      document: nextDoc,
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },

  alignSelected: (direction) => {
    const { document: doc, selectedNodeIds } = get();
    const page = getActivePageFromDoc(doc);
    if (!doc || !page || selectedNodeIds.length < 2) return;
    const selectedNodes = page.nodes.filter(
      (n) => selectedNodeIds.includes(n.id) && !n.locked
    );
    const box = getNodesBoundingBox(selectedNodes);
    if (!box) return;

    const before = structuredClone(doc.pages);
    const selectedSet = new Set(selectedNodes.map((n) => n.id));
    const nextDoc = updateActivePage(doc, (p) => ({
      ...p,
      nodes: p.nodes.map((n) => {
        if (!selectedSet.has(n.id)) return n;
        const g = { ...n.geometry };
        switch (direction) {
          case 'left':
            g.x = box.x;
            break;
          case 'center':
            g.x = box.x + (box.width - g.width) / 2;
            break;
          case 'right':
            g.x = box.x + box.width - g.width;
            break;
          case 'top':
            g.y = box.y;
            break;
          case 'middle':
            g.y = box.y + (box.height - g.height) / 2;
            break;
          case 'bottom':
            g.y = box.y + box.height - g.height;
            break;
        }
        return { ...n, geometry: g };
      }),
    }));
    history.record('Alinhar elementos', before, structuredClone(nextDoc.pages));
    set({
      document: nextDoc,
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },

  distributeSelected: (axis) => {
    const { document: doc, selectedNodeIds } = get();
    const page = getActivePageFromDoc(doc);
    if (!doc || !page || selectedNodeIds.length < 3) return;
    const selected = page.nodes
      .filter((n) => selectedNodeIds.includes(n.id) && !n.locked)
      .sort((a, b) =>
        axis === 'horizontal'
          ? a.geometry.x - b.geometry.x
          : a.geometry.y - b.geometry.y
      );
    if (selected.length < 3) return;

    const first = selected[0]!;
    const last = selected[selected.length - 1]!;
    const positions = new Map<EntityId, number>();

    if (axis === 'horizontal') {
      const totalSpan = last.geometry.x + last.geometry.width - first.geometry.x;
      const sumWidths = selected.reduce((acc, n) => acc + n.geometry.width, 0);
      const gap = (totalSpan - sumWidths) / (selected.length - 1);
      let cursor = first.geometry.x;
      for (const n of selected) {
        positions.set(n.id, Math.round(cursor));
        cursor += n.geometry.width + gap;
      }
    } else {
      const totalSpan = last.geometry.y + last.geometry.height - first.geometry.y;
      const sumHeights = selected.reduce((acc, n) => acc + n.geometry.height, 0);
      const gap = (totalSpan - sumHeights) / (selected.length - 1);
      let cursor = first.geometry.y;
      for (const n of selected) {
        positions.set(n.id, Math.round(cursor));
        cursor += n.geometry.height + gap;
      }
    }

    const before = structuredClone(doc.pages);
    const nextDoc = updateActivePage(doc, (p) => ({
      ...p,
      nodes: p.nodes.map((n) => {
        const val = positions.get(n.id);
        if (val === undefined) return n;
        return {
          ...n,
          geometry:
            axis === 'horizontal'
              ? { ...n.geometry, x: val }
              : { ...n.geometry, y: val },
        };
      }),
    }));
    history.record('Distribuir elementos', before, structuredClone(nextDoc.pages));
    set({
      document: nextDoc,
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },

  addNodeComment: (nodeId, text, author = 'Local') => {
    const trimmed = text.trim();
    if (!trimmed) return;
    get().updateNode(
      nodeId,
      (n) => ({
        ...n,
        comments: [
          ...(n.comments ?? []),
          {
            id: createId('cmt'),
            author,
            text: trimmed,
            createdAt: nowIso(),
            resolved: false,
          },
        ],
      }),
      'Adicionar comentário'
    );
  },

  toggleCommentResolved: (nodeId, commentId) => {
    get().updateNode(
      nodeId,
      (n) => ({
        ...n,
        comments: (n.comments ?? []).map((c) =>
          c.id === commentId ? { ...c, resolved: !c.resolved } : c
        ),
      }),
      'Resolver comentário'
    );
  },

  createSnapshot: (name) => {
    const doc = get().document;
    if (!doc) return;
    const snap = {
      id: createId('snap'),
      name: name.trim() || `Versão ${(doc.snapshots?.length ?? 0) + 1}`,
      createdAt: nowIso(),
      pages: structuredClone(doc.pages),
    };
    set({
      document: {
        ...doc,
        snapshots: [snap, ...(doc.snapshots ?? [])].slice(0, 30),
        updatedAt: nowIso(),
      },
      dirty: true,
    });
  },

  restoreSnapshot: (snapshotId) => {
    const doc = get().document;
    if (!doc) return;
    const snap = doc.snapshots?.find((s) => s.id === snapshotId);
    if (!snap) return;
    const before = structuredClone(doc.pages);
    const restoredPages = structuredClone(snap.pages);
    history.record(`Restaurar "${snap.name}"`, before, structuredClone(restoredPages));
    set({
      document: {
        ...doc,
        pages: restoredPages,
        activePageId: restoredPages[0]!.id,
        updatedAt: nowIso(),
      },
      selectedNodeIds: [],
      selectedEdgeIds: [],
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },

  undo: () => {
    const doc = get().document;
    if (!doc) return;
    const previousPages = history.undo();
    if (!previousPages) return;
    const validActive = previousPages.some((p) => p.id === doc.activePageId)
      ? doc.activePageId
      : previousPages[0]!.id;
    set({
      document: {
        ...doc,
        pages: structuredClone(previousPages),
        activePageId: validActive,
        updatedAt: nowIso(),
      },
      selectedNodeIds: [],
      selectedEdgeIds: [],
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },

  redo: () => {
    const doc = get().document;
    if (!doc) return;
    const nextPages = history.redo();
    if (!nextPages) return;
    const validActive = nextPages.some((p) => p.id === doc.activePageId)
      ? doc.activePageId
      : nextPages[0]!.id;
    set({
      document: {
        ...doc,
        pages: structuredClone(nextPages),
        activePageId: validActive,
        updatedAt: nowIso(),
      },
      selectedNodeIds: [],
      selectedEdgeIds: [],
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      dirty: true,
    });
  },
}));
