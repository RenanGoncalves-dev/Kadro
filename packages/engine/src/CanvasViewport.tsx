import React, { useEffect, useRef, useState } from 'react';
import {
  computeSmartGuides,
  getNodeAnchorPoint,
  rectsIntersect,
  screenToWorld,
  snapPoint,
  worldToScreen,
  type AnchorSide,
  type DiagramEdge,
  type DiagramNode,
  type DiagramPage,
  type EntityId,
  type NodeGeometry,
  type Point,
  type Rect,
} from '@kadro/core';
import { EdgeMarkersDefs, EdgeSvg } from './EdgeSvg';
import { GridBackground } from './GridBackground';
import { Minimap } from './Minimap';
import { NodeShapeSvg, type ResizeHandleId } from './NodeShapeSvg';
import { selectActivePage, useEditorStore } from './store';

interface DragSession {
  mode: 'pan' | 'move-nodes' | 'marquee' | 'resize' | 'rotate' | 'connect';
  startScreen: Point;
  startWorld: Point;
  initialPositions: Record<EntityId, Point>;
  initialGeometry?: NodeGeometry;
  targetNodeId?: EntityId;
  resizeHandle?: ResizeHandleId;
  sourceNodeId?: EntityId;
  sourceAnchor?: AnchorSide;
  beforePages: DiagramPage[];
  moved: boolean;
}

interface CanvasViewportProps {
  showMinimap?: boolean;
  svgElementRef?: React.RefObject<SVGSVGElement | null>;
}

export function CanvasViewport({ showMinimap = true, svgElementRef }: CanvasViewportProps) {
  const internalSvgRef = useRef<SVGSVGElement | null>(null);
  const svgRef = svgElementRef ?? internalSvgRef;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragSession | null>(null);

  const [spacePressed, setSpacePressed] = useState(false);
  const [editingNodeId, setEditingNodeId] = useState<EntityId | null>(null);
  const [editingText, setEditingText] = useState('');
  const [marqueeRect, setMarqueeRect] = useState<Rect | null>(null);
  const [connectPreview, setConnectPreview] = useState<{ from: Point; to: Point } | null>(
    null
  );
  const [containerSize, setContainerSize] = useState({ width: 900, height: 600 });

  const page = useEditorStore(selectActivePage);
  const document = useEditorStore((s) => s.document);
  const selectedNodeIds = useEditorStore((s) => s.selectedNodeIds);
  const selectedEdgeIds = useEditorStore((s) => s.selectedEdgeIds);
  const activeTool = useEditorStore((s) => s.activeTool);
  const smartGuides = useEditorStore((s) => s.smartGuides);

  const setActiveTool = useEditorStore((s) => s.setActiveTool);
  const setCursorWorld = useEditorStore((s) => s.setCursorWorld);
  const setSmartGuides = useEditorStore((s) => s.setSmartGuides);
  const panBy = useEditorStore((s) => s.panBy);
  const zoomAtPoint = useEditorStore((s) => s.zoomAtPoint);
  const selectNodes = useEditorStore((s) => s.selectNodes);
  const selectEdges = useEditorStore((s) => s.selectEdges);
  const selectAll = useEditorStore((s) => s.selectAll);
  const clearSelection = useEditorStore((s) => s.clearSelection);
  const moveNodesTransient = useEditorStore((s) => s.moveNodesTransient);
  const updateNodeGeometryTransient = useEditorStore((s) => s.updateNodeGeometryTransient);
  const commitNodesSnapshot = useEditorStore((s) => s.commitNodesSnapshot);
  const updateNode = useEditorStore((s) => s.updateNode);
  const addEdge = useEditorStore((s) => s.addEdge);
  const deleteSelectedNodes = useEditorStore((s) => s.deleteSelectedNodes);
  const copySelected = useEditorStore((s) => s.copySelected);
  const pasteClipboard = useEditorStore((s) => s.pasteClipboard);
  const duplicateSelected = useEditorStore((s) => s.duplicateSelected);
  const groupSelected = useEditorStore((s) => s.groupSelected);
  const ungroupSelected = useEditorStore((s) => s.ungroupSelected);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        setContainerSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const isInputTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName.toLowerCase();
      return tag === 'input' || tag === 'textarea' || target.isContentEditable;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isInputTarget(e.target)) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setSpacePressed(true);
        return;
      }

      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (mod && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if (mod && key === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      if (mod && key === 'c') {
        e.preventDefault();
        copySelected();
        return;
      }
      if (mod && key === 'v') {
        e.preventDefault();
        pasteClipboard();
        return;
      }
      if (mod && key === 'd') {
        e.preventDefault();
        duplicateSelected();
        return;
      }
      if (mod && key === 'a') {
        e.preventDefault();
        selectAll();
        return;
      }
      if (mod && key === 'g') {
        e.preventDefault();
        if (e.shiftKey) ungroupSelected();
        else groupSelected();
        return;
      }

      if (!mod && key === 'v') setActiveTool('select');
      if (!mod && key === 'h') setActiveTool('pan');
      if (!mod && key === 'c') setActiveTool('connect');

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteSelectedNodes();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setSpacePressed(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [
    copySelected,
    deleteSelectedNodes,
    duplicateSelected,
    groupSelected,
    pasteClipboard,
    redo,
    selectAll,
    setActiveTool,
    undo,
    ungroupSelected,
  ]);

  if (!page || !document) {
    return (
      <div className="flex h-full w-full items-center justify-center text-sm opacity-70">
        Nenhum diagrama carregado.
      </div>
    );
  }

  const getLocalScreenPoint = (clientX: number, clientY: number): Point => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { x: clientX, y: clientY };
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const commitInlineEdit = () => {
    if (!editingNodeId) return;
    updateNode(editingNodeId, (node) => ({ ...node, label: editingText }), 'Editar texto');
    setEditingNodeId(null);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (editingNodeId) commitInlineEdit();

    const screenPt = getLocalScreenPoint(e.clientX, e.clientY);
    const worldPt = screenToWorld(screenPt, page.viewport);
    const shouldPan = activeTool === 'pan' || spacePressed || e.button === 1;

    if (shouldPan) {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        mode: 'pan',
        startScreen: screenPt,
        startWorld: worldPt,
        initialPositions: {},
        beforePages: [],
        moved: false,
      };
      return;
    }

    if (e.button === 0 && activeTool === 'select') {
      clearSelection();
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        mode: 'marquee',
        startScreen: screenPt,
        startWorld: worldPt,
        initialPositions: {},
        beforePages: [],
        moved: false,
      };
      setMarqueeRect({ x: worldPt.x, y: worldPt.y, width: 0, height: 0 });
    }
  };

  const handleAnchorPointerDown = (
    e: React.PointerEvent<SVGCircleElement>,
    node: DiagramNode,
    side: AnchorSide
  ) => {
    e.stopPropagation();
    const startPt = getNodeAnchorPoint(node, side);
    svgRef.current?.setPointerCapture(e.pointerId);
    dragRef.current = {
      mode: 'connect',
      startScreen: getLocalScreenPoint(e.clientX, e.clientY),
      startWorld: startPt,
      initialPositions: {},
      sourceNodeId: node.id,
      sourceAnchor: side,
      beforePages: [],
      moved: false,
    };
    setConnectPreview({ from: startPt, to: startPt });
  };

  const handleResizePointerDown = (
    e: React.PointerEvent<SVGRectElement>,
    node: DiagramNode,
    handle: ResizeHandleId
  ) => {
    e.stopPropagation();
    const screenPt = getLocalScreenPoint(e.clientX, e.clientY);
    svgRef.current?.setPointerCapture(e.pointerId);
    dragRef.current = {
      mode: 'resize',
      startScreen: screenPt,
      startWorld: screenToWorld(screenPt, page.viewport),
      initialPositions: {},
      initialGeometry: { ...node.geometry },
      targetNodeId: node.id,
      resizeHandle: handle,
      beforePages: structuredClone(document.pages),
      moved: false,
    };
  };

  const handleRotatePointerDown = (
    e: React.PointerEvent<SVGCircleElement>,
    node: DiagramNode
  ) => {
    e.stopPropagation();
    const screenPt = getLocalScreenPoint(e.clientX, e.clientY);
    svgRef.current?.setPointerCapture(e.pointerId);
    dragRef.current = {
      mode: 'rotate',
      startScreen: screenPt,
      startWorld: screenToWorld(screenPt, page.viewport),
      initialPositions: {},
      initialGeometry: { ...node.geometry },
      targetNodeId: node.id,
      beforePages: structuredClone(document.pages),
      moved: false,
    };
  };

  const handleNodePointerDown = (
    e: React.PointerEvent<SVGGElement>,
    node: DiagramNode
  ) => {
    if (activeTool === 'pan' || spacePressed || e.button === 1) return;
    e.stopPropagation();

    if (activeTool === 'connect') {
      const startPt = getNodeAnchorPoint(node, 'right');
      svgRef.current?.setPointerCapture(e.pointerId);
      dragRef.current = {
        mode: 'connect',
        startScreen: getLocalScreenPoint(e.clientX, e.clientY),
        startWorld: startPt,
        initialPositions: {},
        sourceNodeId: node.id,
        beforePages: [],
        moved: false,
      };
      setConnectPreview({ from: startPt, to: startPt });
      return;
    }

    if (editingNodeId && editingNodeId !== node.id) commitInlineEdit();

    const nextSelection = e.shiftKey
      ? selectedNodeIds.includes(node.id)
        ? selectedNodeIds
        : [...selectedNodeIds, node.id]
      : selectedNodeIds.includes(node.id)
        ? selectedNodeIds
        : [node.id];

    selectNodes(nextSelection);

    const lockedLayer = page.layers.find((l) => l.id === node.layerId)?.locked;
    if (node.locked || lockedLayer) return;

    const screenPt = getLocalScreenPoint(e.clientX, e.clientY);
    const startWorld = screenToWorld(screenPt, page.viewport);
    const currentSelected = useEditorStore.getState().selectedNodeIds;
    const initialPositions: Record<EntityId, Point> = {};
    for (const n of page.nodes) {
      if (currentSelected.includes(n.id)) {
        initialPositions[n.id] = { x: n.geometry.x, y: n.geometry.y };
      }
    }

    svgRef.current?.setPointerCapture(e.pointerId);
    dragRef.current = {
      mode: 'move-nodes',
      startScreen: screenPt,
      startWorld,
      initialPositions,
      targetNodeId: node.id,
      beforePages: structuredClone(document.pages),
      moved: false,
    };
  };

  const handleEdgePointerDown = (e: React.PointerEvent<SVGGElement>, edge: DiagramEdge) => {
    if (activeTool === 'pan' || spacePressed) return;
    e.stopPropagation();
    selectEdges([edge.id]);
  };

  const handleNodeDoubleClick = (e: React.MouseEvent<SVGGElement>, node: DiagramNode) => {
    e.stopPropagation();
    if (node.locked) return;
    setEditingNodeId(node.id);
    setEditingText(node.label);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const screenPt = getLocalScreenPoint(e.clientX, e.clientY);
    const worldPt = screenToWorld(screenPt, page.viewport);
    setCursorWorld({ x: Math.round(worldPt.x), y: Math.round(worldPt.y) });

    const drag = dragRef.current;
    if (!drag) return;

    if (drag.mode === 'pan') {
      const dx = screenPt.x - drag.startScreen.x;
      const dy = screenPt.y - drag.startScreen.y;
      drag.startScreen = screenPt;
      panBy(dx, dy);
      return;
    }

    if (drag.mode === 'marquee') {
      const rx = Math.min(drag.startWorld.x, worldPt.x);
      const ry = Math.min(drag.startWorld.y, worldPt.y);
      const rw = Math.abs(worldPt.x - drag.startWorld.x);
      const rh = Math.abs(worldPt.y - drag.startWorld.y);
      setMarqueeRect({ x: rx, y: ry, width: rw, height: rh });
      return;
    }

    if (drag.mode === 'connect') {
      setConnectPreview({ from: drag.startWorld, to: worldPt });
      return;
    }

    if (drag.mode === 'resize' && drag.initialGeometry && drag.targetNodeId && drag.resizeHandle) {
      const dx = worldPt.x - drag.startWorld.x;
      const dy = worldPt.y - drag.startWorld.y;
      const g = { ...drag.initialGeometry };
      const minSize = 28;
      const h = drag.resizeHandle;

      if (h.includes('e')) g.width = Math.max(minSize, g.width + dx);
      if (h.includes('s')) g.height = Math.max(minSize, g.height + dy);
      if (h.includes('w')) {
        const nextW = Math.max(minSize, g.width - dx);
        g.x = g.x + (g.width - nextW);
        g.width = nextW;
      }
      if (h.includes('n')) {
        const nextH = Math.max(minSize, g.height - dy);
        g.y = g.y + (g.height - nextH);
        g.height = nextH;
      }

      if (page.grid.snapToGrid) {
        const snapped = snapPoint({ x: g.x, y: g.y }, page.grid.size, true);
        g.x = snapped.x;
        g.y = snapped.y;
        g.width = Math.max(minSize, Math.round(g.width / page.grid.size) * page.grid.size);
        g.height = Math.max(minSize, Math.round(g.height / page.grid.size) * page.grid.size);
      }

      drag.moved = true;
      updateNodeGeometryTransient(drag.targetNodeId, g);
      return;
    }

    if (drag.mode === 'rotate' && drag.initialGeometry && drag.targetNodeId) {
      const cx = drag.initialGeometry.x + drag.initialGeometry.width / 2;
      const cy = drag.initialGeometry.y + drag.initialGeometry.height / 2;
      const angleRad = Math.atan2(worldPt.y - cy, worldPt.x - cx);
      let deg = Math.round((angleRad * 180) / Math.PI + 90);
      if (e.shiftKey) deg = Math.round(deg / 15) * 15;
      drag.moved = true;
      updateNodeGeometryTransient(drag.targetNodeId, {
        ...drag.initialGeometry,
        rotation: deg,
      });
      return;
    }

    if (drag.mode === 'move-nodes') {
      let dx = worldPt.x - drag.startWorld.x;
      let dy = worldPt.y - drag.startWorld.y;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) drag.moved = true;

      // Smart guides on primary dragged node
      const primaryId = drag.targetNodeId;
      const primaryNode = primaryId ? page.nodes.find((n) => n.id === primaryId) : null;
      const primaryInit = primaryId ? drag.initialPositions[primaryId] : null;
      if (primaryNode && primaryInit) {
        const movingIds = new Set(Object.keys(drag.initialPositions));
        const others = page.nodes.filter((n) => !movingIds.has(n.id));
        const guideResult = computeSmartGuides(
          {
            x: primaryInit.x + dx,
            y: primaryInit.y + dy,
            width: primaryNode.geometry.width,
            height: primaryNode.geometry.height,
          },
          others
        );
        setSmartGuides(guideResult.guides);
        if (guideResult.guides.some((g) => g.orientation === 'vertical')) {
          dx = guideResult.snappedPos.x - primaryInit.x;
        }
        if (guideResult.guides.some((g) => g.orientation === 'horizontal')) {
          dy = guideResult.snappedPos.y - primaryInit.y;
        }
      }

      const nextPositions: Record<EntityId, Point> = {};
      for (const [id, init] of Object.entries(drag.initialPositions)) {
        const raw = { x: init.x + dx, y: init.y + dy };
        nextPositions[id] =
          smartGuides.length > 0
            ? raw
            : snapPoint(raw, page.grid.size, page.grid.snapToGrid);
      }
      moveNodesTransient(nextPositions);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag) return;

    if (svgRef.current?.hasPointerCapture(e.pointerId)) {
      svgRef.current.releasePointerCapture(e.pointerId);
    }

    if (drag.mode === 'marquee' && marqueeRect) {
      if (marqueeRect.width > 4 || marqueeRect.height > 4) {
        const hit = page.nodes
          .filter((n) => rectsIntersect(n.geometry, marqueeRect))
          .map((n) => n.id);
        selectNodes(hit);
      }
      setMarqueeRect(null);
    }

    if (drag.mode === 'connect' && drag.sourceNodeId) {
      const screenPt = getLocalScreenPoint(e.clientX, e.clientY);
      const worldPt = screenToWorld(screenPt, page.viewport);
      const targetNode = page.nodes.find(
        (n) =>
          n.id !== drag.sourceNodeId &&
          worldPt.x >= n.geometry.x - 10 &&
          worldPt.x <= n.geometry.x + n.geometry.width + 10 &&
          worldPt.y >= n.geometry.y - 10 &&
          worldPt.y <= n.geometry.y + n.geometry.height + 10
      );
      if (targetNode) {
        addEdge(drag.sourceNodeId, targetNode.id, drag.sourceAnchor);
      }
      setConnectPreview(null);
    }

    if ((drag.mode === 'move-nodes' || drag.mode === 'resize' || drag.mode === 'rotate') && drag.moved) {
      const label =
        drag.mode === 'resize'
          ? 'Redimensionar elemento'
          : drag.mode === 'rotate'
            ? 'Rotacionar elemento'
            : 'Mover elemento';
      commitNodesSnapshot(drag.beforePages, label);
    }

    setSmartGuides([]);
    dragRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const screenPt = getLocalScreenPoint(e.clientX, e.clientY);
    if (e.ctrlKey || e.metaKey) {
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      zoomAtPoint(screenPt, page.viewport.zoom * factor);
    } else {
      panBy(-e.deltaX, -e.deltaY);
    }
  };

  const visibleLayerIds = new Set(page.layers.filter((l) => l.visible).map((l) => l.id));
  const nodeMap = new Map(page.nodes.map((n) => [n.id, n]));
  const visibleNodes = page.nodes
    .filter((n) => visibleLayerIds.has(n.layerId))
    .sort((a, b) => a.zIndex - b.zIndex);
  const visibleEdges = page.edges.filter((e) => visibleLayerIds.has(e.layerId));

  const editingNode = editingNodeId
    ? page.nodes.find((n) => n.id === editingNodeId) ?? null
    : null;
  const editingOverlayPos = editingNode
    ? worldToScreen(
        { x: editingNode.geometry.x, y: editingNode.geometry.y },
        page.viewport
      )
    : null;

  const cursorStyle =
    activeTool === 'pan' || spacePressed
      ? 'grab'
      : activeTool === 'connect'
        ? 'crosshair'
        : 'default';

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden select-none"
      style={{ backgroundColor: 'var(--kadro-canvas-bg)' }}
    >
      <svg
        ref={svgRef}
        className="h-full w-full block"
        style={{ cursor: cursorStyle }}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
        role="application"
        aria-label="Área de desenho do diagrama"
      >
        <EdgeMarkersDefs />
        <GridBackground viewport={page.viewport} grid={page.grid} />

        <g
          id="kadro-world-layer"
          transform={`translate(${page.viewport.x}, ${page.viewport.y}) scale(${page.viewport.zoom})`}
        >
          {/* Edges */}
          {visibleEdges.map((edge) => {
            const src = nodeMap.get(edge.sourceNodeId);
            const tgt = nodeMap.get(edge.targetNodeId);
            if (!src || !tgt) return null;
            return (
              <EdgeSvg
                key={edge.id}
                edge={edge}
                source={src}
                target={tgt}
                selected={selectedEdgeIds.includes(edge.id)}
                onPointerDown={handleEdgePointerDown}
              />
            );
          })}

          {/* Nodes */}
          {visibleNodes.map((node) => {
            const isSelected = selectedNodeIds.includes(node.id);
            return (
              <NodeShapeSvg
                key={node.id}
                node={node}
                selected={isSelected}
                showHandles={isSelected && selectedNodeIds.length === 1 && activeTool === 'select'}
                showAnchors={activeTool === 'connect' || (isSelected && selectedNodeIds.length === 1)}
                isEditing={editingNodeId === node.id}
                onPointerDown={handleNodePointerDown}
                onDoubleClick={handleNodeDoubleClick}
                onResizePointerDown={handleResizePointerDown}
                onRotatePointerDown={handleRotatePointerDown}
                onAnchorPointerDown={handleAnchorPointerDown}
              />
            );
          })}

          {/* Live connection preview */}
          {connectPreview && (
            <line
              x1={connectPreview.from.x}
              y1={connectPreview.from.y}
              x2={connectPreview.to.x}
              y2={connectPreview.to.y}
              stroke="#0d9488"
              strokeWidth={2}
              strokeDasharray="6 4"
              pointerEvents="none"
            />
          )}

          {/* Smart alignment guides */}
          {smartGuides.map((g, idx) =>
            g.orientation === 'vertical' ? (
              <line
                key={`gv-${idx}`}
                x1={g.position}
                y1={-10000}
                x2={g.position}
                y2={10000}
                stroke="#0d9488"
                strokeWidth={1 / page.viewport.zoom}
                strokeDasharray="4 4"
                pointerEvents="none"
              />
            ) : (
              <line
                key={`gh-${idx}`}
                x1={-10000}
                y1={g.position}
                x2={10000}
                y2={g.position}
                stroke="#0d9488"
                strokeWidth={1 / page.viewport.zoom}
                strokeDasharray="4 4"
                pointerEvents="none"
              />
            )
          )}

          {/* Marquee selection rectangle */}
          {marqueeRect && (
            <rect
              x={marqueeRect.x}
              y={marqueeRect.y}
              width={marqueeRect.width}
              height={marqueeRect.height}
              fill="rgba(37, 99, 235, 0.1)"
              stroke="var(--kadro-accent)"
              strokeWidth={1 / page.viewport.zoom}
              pointerEvents="none"
            />
          )}
        </g>
      </svg>

      {editingNode && editingOverlayPos && (
        <input
          autoFocus
          value={editingText}
          onChange={(e) => setEditingText(e.target.value)}
          onBlur={commitInlineEdit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitInlineEdit();
            if (e.key === 'Escape') setEditingNodeId(null);
          }}
          style={{
            position: 'absolute',
            left: editingOverlayPos.x,
            top: editingOverlayPos.y + (editingNode.geometry.height * page.viewport.zoom) / 2 - 16,
            width: Math.max(100, editingNode.geometry.width * page.viewport.zoom),
            fontSize: Math.max(12, editingNode.style.fontSize * page.viewport.zoom),
          }}
          className="rounded border border-blue-500 bg-white px-2 py-1 text-center text-slate-900 shadow-md outline-none"
        />
      )}

      {showMinimap && (
        <Minimap
          containerWidth={containerSize.width}
          containerHeight={containerSize.height}
        />
      )}
    </div>
  );
}
