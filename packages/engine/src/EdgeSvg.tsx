import type React from 'react';
import { computeEdgePath, type DiagramEdge, type DiagramNode, type EdgeMarkerType } from '@kadro/core';

export function EdgeMarkersDefs() {
  return (
    <defs>
      <marker id="kadro-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="context-stroke" />
      </marker>
      <marker id="kadro-open-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
        <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke="context-stroke" strokeWidth="1.6" />
      </marker>
      <marker id="kadro-hollow-triangle" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="9" markerHeight="9" orient="auto-start-reverse">
        <path d="M 1 1 L 11 6 L 1 11 z" fill="#ffffff" stroke="context-stroke" strokeWidth="1.5" />
      </marker>
      <marker id="kadro-diamond" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="9" markerHeight="9" orient="auto-start-reverse">
        <path d="M 0 6 L 6 1 L 12 6 L 6 11 z" fill="context-stroke" />
      </marker>
      <marker id="kadro-hollow-diamond" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="9" markerHeight="9" orient="auto-start-reverse">
        <path d="M 1 6 L 6 1 L 11 6 L 6 11 z" fill="#ffffff" stroke="context-stroke" strokeWidth="1.5" />
      </marker>
      <marker id="kadro-circle" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <circle cx="5" cy="5" r="3.5" fill="#ffffff" stroke="context-stroke" strokeWidth="1.5" />
      </marker>
    </defs>
  );
}

function markerUrl(marker: EdgeMarkerType): string | undefined {
  if (marker === 'none') return undefined;
  return `url(#kadro-${marker})`;
}

interface EdgeSvgProps {
  edge: DiagramEdge;
  source: DiagramNode;
  target: DiagramNode;
  selected: boolean;
  onPointerDown: (e: React.PointerEvent<SVGGElement>, edge: DiagramEdge) => void;
}

export function EdgeSvg({ edge, source, target, selected, onPointerDown }: EdgeSvgProps) {
  const computed = computeEdgePath(edge, source, target);
  const strokeColor = selected ? 'var(--kadro-accent)' : edge.style.stroke;

  return (
    <g
      onPointerDown={(e) => onPointerDown(e, edge)}
      style={{ cursor: 'pointer' }}
      role="graphics-symbol"
      aria-label={edge.label || 'Conector'}
    >
      {/* Invisible wide hit target for easy selection */}
      <path d={computed.svgPath} fill="none" stroke="transparent" strokeWidth={14} />

      <path
        d={computed.svgPath}
        fill="none"
        stroke={strokeColor}
        strokeWidth={selected ? edge.style.strokeWidth + 1 : edge.style.strokeWidth}
        strokeDasharray={edge.style.dashed ? '6 4' : undefined}
        markerStart={markerUrl(edge.style.startMarker)}
        markerEnd={markerUrl(edge.style.endMarker)}
      />

      {edge.label && (
        <g transform={`translate(${computed.labelPoint.x}, ${computed.labelPoint.y})`}>
          <rect
            x={-(edge.label.length * 3.6 + 8)}
            y={-10}
            width={edge.label.length * 7.2 + 16}
            height={20}
            rx={4}
            fill="var(--kadro-surface)"
            stroke={selected ? 'var(--kadro-accent)' : 'var(--kadro-border)'}
            strokeWidth={1}
          />
          <text
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={11}
            fill="var(--kadro-text)"
            style={{ userSelect: 'none', pointerEvents: 'none' }}
          >
            {edge.label}
          </text>
        </g>
      )}

      {edge.sourceLabel && (
        <text
          x={computed.start.x + 10}
          y={computed.start.y - 8}
          fontSize={10}
          fontWeight={600}
          fill="var(--kadro-text-muted)"
          style={{ userSelect: 'none', pointerEvents: 'none' }}
        >
          {edge.sourceLabel}
        </text>
      )}

      {edge.targetLabel && (
        <text
          x={computed.end.x - 16}
          y={computed.end.y - 8}
          fontSize={10}
          fontWeight={600}
          fill="var(--kadro-text-muted)"
          style={{ userSelect: 'none', pointerEvents: 'none' }}
        >
          {edge.targetLabel}
        </text>
      )}
    </g>
  );
}
