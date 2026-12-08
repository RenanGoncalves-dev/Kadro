import type React from 'react';
import { getNodeAnchorPoint, type AnchorSide, type DiagramNode } from '@kadro/core';

export type ResizeHandleId = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

interface DbColumnSemantic {
  name: string;
  dataType: string;
  pk?: boolean;
  fk?: boolean;
  notNull?: boolean;
  unique?: boolean;
}

interface NodeShapeSvgProps {
  node: DiagramNode;
  selected: boolean;
  showHandles: boolean;
  showAnchors: boolean;
  isEditing: boolean;
  onPointerDown: (e: React.PointerEvent<SVGGElement>, node: DiagramNode) => void;
  onDoubleClick: (e: React.MouseEvent<SVGGElement>, node: DiagramNode) => void;
  onResizePointerDown?: (
    e: React.PointerEvent<SVGRectElement>,
    node: DiagramNode,
    handle: ResizeHandleId
  ) => void;
  onRotatePointerDown?: (e: React.PointerEvent<SVGCircleElement>, node: DiagramNode) => void;
  onAnchorPointerDown?: (
    e: React.PointerEvent<SVGCircleElement>,
    node: DiagramNode,
    side: AnchorSide
  ) => void;
}

const ANCHOR_SIDES: AnchorSide[] = ['top', 'right', 'bottom', 'left'];

export function NodeShapeSvg({
  node,
  selected,
  showHandles,
  showAnchors,
  isEditing,
  onPointerDown,
  onDoubleClick,
  onResizePointerDown,
  onRotatePointerDown,
  onAnchorPointerDown,
}: NodeShapeSvgProps) {
  const { x, y, width, height, rotation } = node.geometry;
  const { fill, stroke, strokeWidth, opacity, textColor, fontSize, fontWeight, borderRadius } =
    node.style;
  const cx = x + width / 2;
  const cy = y + height / 2;
  const transform = rotation !== 0 ? `rotate(${rotation} ${cx} ${cy})` : undefined;

  const renderShape = () => {
    switch (node.type) {
      case 'rectangle':
      case 'rounded-rectangle':
      case 'er-entity':
      case 'arch-service':
      case 'bpmn-task':
        return (
          <rect
            x={x}
            y={y}
            width={width}
            height={height}
            rx={
              node.type === 'rounded-rectangle' ||
              node.type === 'bpmn-task' ||
              node.type === 'arch-service'
                ? (borderRadius ?? 12)
                : (borderRadius ?? 2)
            }
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        );

      case 'ellipse':
      case 'uml-usecase':
        return (
          <ellipse
            cx={cx}
            cy={cy}
            rx={width / 2}
            ry={height / 2}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        );

      case 'diamond':
      case 'bpmn-gateway-xor':
      case 'bpmn-gateway-and': {
        const points = `${cx},${y} ${x + width},${cy} ${cx},${y + height} ${x},${cy}`;
        return (
          <g>
            <polygon points={points} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            {node.type === 'bpmn-gateway-xor' && (
              <path
                d={`M ${cx - 10} ${cy - 10} L ${cx + 10} ${cy + 10} M ${cx + 10} ${cy - 10} L ${cx - 10} ${cy + 10}`}
                stroke={stroke}
                strokeWidth={2.5}
              />
            )}
            {node.type === 'bpmn-gateway-and' && (
              <path
                d={`M ${cx} ${cy - 12} L ${cx} ${cy + 12} M ${cx - 12} ${cy} L ${cx + 12} ${cy}`}
                stroke={stroke}
                strokeWidth={2.5}
              />
            )}
          </g>
        );
      }

      case 'parallelogram': {
        const skew = Math.min(24, width * 0.16);
        const points = `${x + skew},${y} ${x + width},${y} ${x + width - skew},${y + height} ${x},${y + height}`;
        return <polygon points={points} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />;
      }

      case 'cylinder': {
        const ry = Math.min(14, height * 0.16);
        return (
          <g>
            <path
              d={`M ${x} ${y + ry} L ${x} ${y + height - ry} A ${width / 2} ${ry} 0 0 0 ${x + width} ${y + height - ry} L ${x + width} ${y + ry}`}
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
            />
            <ellipse
              cx={cx}
              cy={y + ry}
              rx={width / 2}
              ry={ry}
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
            />
          </g>
        );
      }

      case 'document': {
        const wave = Math.min(14, height * 0.18);
        return (
          <path
            d={`M ${x} ${y} L ${x + width} ${y} L ${x + width} ${y + height - wave} Q ${x + width * 0.75} ${y + height - wave * 2} ${cx} ${y + height - wave} T ${x} ${y + height - wave} Z`}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        );
      }

      case 'arch-cloud':
        return (
          <path
            d={`M ${x + width * 0.25} ${y + height * 0.85} H ${x + width * 0.78} C ${x + width * 0.96} ${y + height * 0.85} ${x + width} ${y + height * 0.55} ${x + width * 0.85} ${y + height * 0.45} C ${x + width * 0.86} ${y + height * 0.18} ${x + width * 0.6} ${y + height * 0.08} ${x + width * 0.48} ${y + height * 0.24} C ${x + width * 0.32} ${y + height * 0.1} ${x + width * 0.1} ${y + height * 0.28} ${x + width * 0.16} ${y + height * 0.5} C ${x + width * 0.02} ${y + height * 0.55} ${x + width * 0.06} ${y + height * 0.85} ${x + width * 0.25} ${y + height * 0.85} Z`}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        );

      case 'arch-queue':
        return (
          <g>
            <rect x={x} y={y} width={width} height={height} rx={8} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            <line x1={x + 18} y1={y} x2={x + 18} y2={y + height} stroke={stroke} strokeWidth={1.2} />
            <line x1={x + width - 18} y1={y} x2={x + width - 18} y2={y + height} stroke={stroke} strokeWidth={1.2} />
          </g>
        );

      case 'uml-actor': {
        const headR = Math.min(14, width * 0.22);
        const headY = y + headR + 4;
        const bodyTop = headY + headR;
        const bodyBottom = y + height * 0.62;
        return (
          <g>
            <rect x={x} y={y} width={width} height={height} fill="transparent" />
            <circle cx={cx} cy={headY} r={headR} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            <line x1={cx} y1={bodyTop} x2={cx} y2={bodyBottom} stroke={stroke} strokeWidth={strokeWidth} />
            <line x1={cx - width * 0.34} y1={bodyTop + 12} x2={cx + width * 0.34} y2={bodyTop + 12} stroke={stroke} strokeWidth={strokeWidth} />
            <line x1={cx} y1={bodyBottom} x2={cx - width * 0.28} y2={y + height - 22} stroke={stroke} strokeWidth={strokeWidth} />
            <line x1={cx} y1={bodyBottom} x2={cx + width * 0.28} y2={y + height - 22} stroke={stroke} strokeWidth={strokeWidth} />
          </g>
        );
      }

      case 'uml-component':
        return (
          <g>
            <rect x={x + 10} y={y} width={width - 10} height={height} rx={3} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            <rect x={x} y={y + 16} width={20} height={12} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            <rect x={x} y={y + 38} width={20} height={12} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
          </g>
        );

      case 'uml-package': {
        const tabW = Math.min(80, width * 0.4);
        const tabH = 22;
        return (
          <g>
            <rect x={x} y={y} width={tabW} height={tabH} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            <rect x={x} y={y + tabH} width={width} height={height - tabH} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
          </g>
        );
      }

      case 'uml-node': {
        const d = 14;
        return (
          <g>
            <polygon
              points={`${x},${y + d} ${x + d},${y} ${x + width},${y} ${x + width - d},${y + d}`}
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
            />
            <polygon
              points={`${x + width - d},${y + d} ${x + width},${y} ${x + width},${y + height - d} ${x + width - d},${y + height}`}
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
            />
            <rect x={x} y={y + d} width={width - d} height={height - d} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
          </g>
        );
      }

      case 'uml-lifeline': {
        const headH = 44;
        return (
          <g>
            <rect x={x} y={y} width={width} height={headH} rx={4} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            <line
              x1={cx}
              y1={y + headH}
              x2={cx}
              y2={y + height}
              stroke={stroke}
              strokeWidth={2}
              strokeDasharray="6 5"
            />
          </g>
        );
      }

      case 'uml-class':
      case 'uml-interface': {
        const payload = (node.semantic?.payload ?? {}) as {
          stereotype?: string;
          attributes?: string[];
          methods?: string[];
        };
        const attributes = payload.attributes ?? [];
        const methods = payload.methods ?? [];
        const headerH = payload.stereotype ? 40 : 30;
        const attrH = Math.max(26, attributes.length * 17 + 10);
        return (
          <g>
            <rect x={x} y={y} width={width} height={height} rx={3} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            <rect x={x} y={y} width={width} height={headerH} rx={2} fill={stroke} fillOpacity={0.12} />
            <line x1={x} y1={y + headerH} x2={x + width} y2={y + headerH} stroke={stroke} strokeWidth={1.2} />
            <line x1={x} y1={y + headerH + attrH} x2={x + width} y2={y + headerH + attrH} stroke={stroke} strokeWidth={1.2} />
            {payload.stereotype && (
              <text x={cx} y={y + 13} textAnchor="middle" fontSize={10} fill={stroke} style={{ userSelect: 'none', pointerEvents: 'none' }}>
                {`«${payload.stereotype}»`}
              </text>
            )}
            {!isEditing && (
              <text
                x={cx}
                y={y + (payload.stereotype ? 28 : 19)}
                textAnchor="middle"
                fontSize={13}
                fontWeight={700}
                fill={textColor}
                style={{ userSelect: 'none', pointerEvents: 'none' }}
              >
                {node.label}
              </text>
            )}
            {attributes.slice(0, 6).map((attr, idx) => (
              <text
                key={`a-${idx}`}
                x={x + 8}
                y={y + headerH + 16 + idx * 16}
                fontSize={11}
                fontFamily="JetBrains Mono, monospace"
                fill={textColor}
                style={{ userSelect: 'none', pointerEvents: 'none' }}
              >
                {attr}
              </text>
            ))}
            {methods.slice(0, 6).map((m, idx) => (
              <text
                key={`m-${idx}`}
                x={x + 8}
                y={y + headerH + attrH + 16 + idx * 16}
                fontSize={11}
                fontFamily="JetBrains Mono, monospace"
                fill={textColor}
                style={{ userSelect: 'none', pointerEvents: 'none' }}
              >
                {m}
              </text>
            ))}
          </g>
        );
      }

      case 'db-table': {
        const columns = ((node.semantic?.payload?.columns ?? []) as DbColumnSemantic[]);
        const headerH = 32;
        return (
          <g>
            <rect x={x} y={y} width={width} height={height} rx={6} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            <rect x={x} y={y} width={width} height={headerH} rx={5} fill={stroke} />
            {!isEditing && (
              <text
                x={x + 10}
                y={y + 20}
                fontSize={13}
                fontWeight={700}
                fill="#ffffff"
                style={{ userSelect: 'none', pointerEvents: 'none' }}
              >
                {node.label}
              </text>
            )}
            {columns.slice(0, 12).map((col, idx) => {
              const rowY = y + headerH + 18 + idx * 20;
              if (rowY > y + height - 6) return null;
              const badge = col.pk ? 'PK' : col.fk ? 'FK' : '';
              return (
                <g key={`${col.name}-${idx}`}>
                  {badge && (
                    <text
                      x={x + 8}
                      y={rowY}
                      fontSize={9}
                      fontWeight={700}
                      fill={col.pk ? '#d97706' : '#2563eb'}
                      style={{ userSelect: 'none', pointerEvents: 'none' }}
                    >
                      {badge}
                    </text>
                  )}
                  <text
                    x={x + (badge ? 30 : 10)}
                    y={rowY}
                    fontSize={11}
                    fontFamily="JetBrains Mono, monospace"
                    fill={textColor}
                    style={{ userSelect: 'none', pointerEvents: 'none' }}
                  >
                    {col.name}
                  </text>
                  <text
                    x={x + width - 8}
                    y={rowY}
                    textAnchor="end"
                    fontSize={10}
                    fontFamily="JetBrains Mono, monospace"
                    fill="#64748b"
                    style={{ userSelect: 'none', pointerEvents: 'none' }}
                  >
                    {col.dataType}
                  </text>
                </g>
              );
            })}
          </g>
        );
      }

      case 'bpmn-start-event':
      case 'bpmn-intermediate-event':
      case 'bpmn-end-event': {
        const r = Math.min(width, height) / 2;
        return (
          <g>
            <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth={node.type === 'bpmn-end-event' ? 4 : 2} />
            {node.type === 'bpmn-intermediate-event' && (
              <circle cx={cx} cy={cy} r={r - 5} fill="none" stroke={stroke} strokeWidth={1.5} />
            )}
          </g>
        );
      }

      case 'bpmn-pool':
        return (
          <g>
            <rect x={x} y={y} width={width} height={height} rx={2} fill={fill} fillOpacity={0.35} stroke={stroke} strokeWidth={strokeWidth} />
            <rect x={x} y={y} width={34} height={height} fill={stroke} fillOpacity={0.12} stroke={stroke} strokeWidth={1.2} />
          </g>
        );

      case 'text':
        return (
          <rect
            x={x}
            y={y}
            width={width}
            height={height}
            fill="transparent"
            stroke={selected ? 'var(--kadro-accent)' : 'transparent'}
            strokeWidth={1}
            strokeDasharray="4 4"
          />
        );
    }
  };

  const hasCustomLabelLayout =
    node.type === 'uml-class' ||
    node.type === 'uml-interface' ||
    node.type === 'db-table';

  const labelY =
    node.type === 'uml-actor'
      ? y + height - 8
      : node.type === 'uml-lifeline'
        ? y + 22
        : node.type === 'bpmn-start-event' ||
            node.type === 'bpmn-intermediate-event' ||
            node.type === 'bpmn-end-event' ||
            node.type === 'bpmn-gateway-xor' ||
            node.type === 'bpmn-gateway-and'
          ? y + height + 14
          : cy;

  const lines = node.label.split('\n');
  const lineHeight = fontSize * 1.25;
  const startY = labelY - ((lines.length - 1) * lineHeight) / 2;

  const handleSize = 8;
  const resizeHandles: Array<{ id: ResizeHandleId; hx: number; hy: number; cursor: string }> = [
    { id: 'nw', hx: x, hy: y, cursor: 'nwse-resize' },
    { id: 'n', hx: cx, hy: y, cursor: 'ns-resize' },
    { id: 'ne', hx: x + width, hy: y, cursor: 'nesw-resize' },
    { id: 'e', hx: x + width, hy: cy, cursor: 'ew-resize' },
    { id: 'se', hx: x + width, hy: y + height, cursor: 'nwse-resize' },
    { id: 's', hx: cx, hy: y + height, cursor: 'ns-resize' },
    { id: 'sw', hx: x, hy: y + height, cursor: 'nesw-resize' },
    { id: 'w', hx: x, hy: cy, cursor: 'ew-resize' },
  ];

  const commentCount = node.comments?.filter((c) => !c.resolved).length ?? 0;

  return (
    <g
      transform={transform}
      opacity={opacity}
      onPointerDown={(e) => onPointerDown(e, node)}
      onDoubleClick={(e) => onDoubleClick(e, node)}
      style={{ cursor: node.locked ? 'not-allowed' : 'move' }}
      role="graphics-symbol"
      aria-label={node.label}
    >
      {renderShape()}

      {!isEditing && !hasCustomLabelLayout && (
        <text
          x={node.type === 'bpmn-pool' ? x + 17 : cx}
          y={node.type === 'bpmn-pool' ? cy : startY}
          transform={
            node.type === 'bpmn-pool'
              ? `rotate(-90 ${x + 17} ${cy})`
              : undefined
          }
          textAnchor="middle"
          dominantBaseline="central"
          fill={textColor}
          fontSize={fontSize}
          fontWeight={fontWeight}
          style={{
            userSelect: 'none',
            pointerEvents: 'none',
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          {lines.map((line, idx) => (
            <tspan key={idx} x={node.type === 'bpmn-pool' ? x + 17 : cx} dy={idx === 0 ? 0 : lineHeight}>
              {line}
            </tspan>
          ))}
        </text>
      )}

      {commentCount > 0 && (
        <g transform={`translate(${x + width - 6}, ${y - 6})`} pointerEvents="none">
          <circle r={9} fill="#f59e0b" />
          <text textAnchor="middle" dominantBaseline="central" fontSize={10} fontWeight={700} fill="#ffffff">
            {commentCount}
          </text>
        </g>
      )}

      {selected && (
        <rect
          x={x - 3}
          y={y - 3}
          width={width + 6}
          height={height + 6}
          rx={3}
          fill="none"
          stroke="var(--kadro-accent)"
          strokeWidth={1.5}
          strokeDasharray="5 3"
          pointerEvents="none"
        />
      )}

      {showHandles && !node.locked && (
        <g>
          {/* Rotation stem & handle */}
          <line x1={cx} y1={y - 3} x2={cx} y2={y - 22} stroke="var(--kadro-accent)" strokeWidth={1.2} />
          <circle
            cx={cx}
            cy={y - 24}
            r={5}
            fill="#ffffff"
            stroke="var(--kadro-accent)"
            strokeWidth={1.8}
            style={{ cursor: 'grab' }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onRotatePointerDown?.(e, node);
            }}
          />

          {/* 8 Resize handles */}
          {resizeHandles.map((h) => (
            <rect
              key={h.id}
              x={h.hx - handleSize / 2}
              y={h.hy - handleSize / 2}
              width={handleSize}
              height={handleSize}
              rx={1.5}
              fill="#ffffff"
              stroke="var(--kadro-accent)"
              strokeWidth={1.5}
              style={{ cursor: h.cursor }}
              onPointerDown={(e) => {
                e.stopPropagation();
                onResizePointerDown?.(e, node, h.id);
              }}
            />
          ))}
        </g>
      )}

      {showAnchors && (
        <g>
          {ANCHOR_SIDES.map((side) => {
            const pt = getNodeAnchorPoint(node, side);
            return (
              <circle
                key={side}
                cx={pt.x}
                cy={pt.y}
                r={5.5}
                fill="#0d9488"
                stroke="#ffffff"
                strokeWidth={1.8}
                style={{ cursor: 'crosshair' }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onAnchorPointerDown?.(e, node, side);
                }}
              />
            );
          })}
        </g>
      )}
    </g>
  );
}
