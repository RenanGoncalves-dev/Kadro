import type { GridSettings, ViewportState } from '@kadro/core';

interface GridBackgroundProps {
  viewport: ViewportState;
  grid: GridSettings;
}

export function GridBackground({ viewport, grid }: GridBackgroundProps) {
  if (grid.mode === 'none') return null;

  const scaledSize = grid.size * viewport.zoom;
  // Avoid ultra-dense grid rendering when zoomed far out
  const effectiveSize = scaledSize < 8 ? scaledSize * 4 : scaledSize;
  const offsetX = ((viewport.x % effectiveSize) + effectiveSize) % effectiveSize;
  const offsetY = ((viewport.y % effectiveSize) + effectiveSize) % effectiveSize;
  const patternId = `kadro-grid-${grid.mode}`;

  return (
    <g pointerEvents="none" aria-hidden="true">
      <defs>
        <pattern
          id={patternId}
          width={effectiveSize}
          height={effectiveSize}
          patternUnits="userSpaceOnUse"
          x={offsetX}
          y={offsetY}
        >
          {grid.mode === 'dots' ? (
            <circle
              cx={1}
              cy={1}
              r={Math.max(1, Math.min(1.8, viewport.zoom * 1.1))}
              fill="var(--kadro-grid-color)"
            />
          ) : (
            <path
              d={`M ${effectiveSize} 0 L 0 0 0 ${effectiveSize}`}
              fill="none"
              stroke="var(--kadro-grid-color)"
              strokeWidth={1}
            />
          )}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </g>
  );
}
