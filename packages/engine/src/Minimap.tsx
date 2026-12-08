import type React from 'react';
import { getNodesBoundingBox } from '@kadro/core';
import { selectActivePage, useEditorStore } from './store';

interface MinimapProps {
  containerWidth: number;
  containerHeight: number;
}

export function Minimap({ containerWidth, containerHeight }: MinimapProps) {
  const page = useEditorStore(selectActivePage);
  const setViewport = useEditorStore((s) => s.setViewport);

  if (!page) return null;

  const mapW = 168;
  const mapH = 110;
  const box = getNodesBoundingBox(page.nodes) ?? { x: -200, y: -150, width: 800, height: 600 };
  const pad = 120;
  const worldX = box.x - pad;
  const worldY = box.y - pad;
  const worldW = Math.max(box.width + pad * 2, 600);
  const worldH = Math.max(box.height + pad * 2, 400);

  const scale = Math.min(mapW / worldW, mapH / worldH);

  const viewWorldX = -page.viewport.x / page.viewport.zoom;
  const viewWorldY = -page.viewport.y / page.viewport.zoom;
  const viewWorldW = containerWidth / page.viewport.zoom;
  const viewWorldH = containerHeight / page.viewport.zoom;

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const targetWorldX = worldX + mx / scale;
    const targetWorldY = worldY + my / scale;
    setViewport({
      zoom: page.viewport.zoom,
      x: containerWidth / 2 - targetWorldX * page.viewport.zoom,
      y: containerHeight / 2 - targetWorldY * page.viewport.zoom,
    });
  };

  return (
    <div
      className="absolute bottom-3 right-3 overflow-hidden rounded-lg border shadow-md"
      style={{
        width: mapW,
        height: mapH,
        backgroundColor: 'var(--kadro-surface)',
        borderColor: 'var(--kadro-border)',
      }}
      title="Minimap — clique para navegar"
    >
      <svg
        width={mapW}
        height={mapH}
        onClick={handleClick}
        className="block cursor-pointer"
      >
        <g transform={`scale(${scale}) translate(${-worldX}, ${-worldY})`}>
          {page.nodes.map((node) => (
            <rect
              key={node.id}
              x={node.geometry.x}
              y={node.geometry.y}
              width={node.geometry.width}
              height={node.geometry.height}
              rx={4}
              fill={node.style.stroke === 'transparent' ? '#64748b' : node.style.stroke}
              fillOpacity={0.55}
            />
          ))}
          <rect
            x={viewWorldX}
            y={viewWorldY}
            width={viewWorldW}
            height={viewWorldH}
            fill="var(--kadro-accent)"
            fillOpacity={0.12}
            stroke="var(--kadro-accent)"
            strokeWidth={2 / scale}
          />
        </g>
      </svg>
    </div>
  );
}
