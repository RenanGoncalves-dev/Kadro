import {
  createEdge,
  createNode,
  type DiagramEdge,
  type DiagramNode,
  type DiagramPage,
  type NodeShapeType,
} from '@kadro/core';
import type { InteropResult } from './sql';

function safeId(index: number): string {
  return `N${index + 1}`;
}

function escapeMermaidLabel(label: string): string {
  return label.replace(/"/g, "'").replace(/\n/g, ' ');
}

export function generateMermaid(page: DiagramPage): InteropResult<string> {
  const warnings: string[] = [];
  if (page.nodes.length === 0) {
    return { output: 'flowchart TD\n  %% Página vazia', warnings };
  }

  const hasOnlyDb = page.nodes.every((n) => n.type === 'db-table');
  if (hasOnlyDb) {
    const lines = ['erDiagram'];
    const nodeNameById = new Map<string, string>();
    for (const node of page.nodes) {
      const name = node.label.replace(/[^a-zA-Z0-9_]/g, '_') || 'TABLE';
      nodeNameById.set(node.id, name);
      lines.push(`  ${name} {`);
      const cols = (node.semantic?.payload?.columns ?? []) as Array<{
        name: string;
        dataType: string;
        pk?: boolean;
        fk?: boolean;
      }>;
      for (const c of cols) {
        const key = c.pk ? ' PK' : c.fk ? ' FK' : '';
        lines.push(`    ${c.dataType.replace(/\s+/g, '_')} ${c.name}${key}`);
      }
      lines.push('  }');
    }
    for (const edge of page.edges) {
      const s = nodeNameById.get(edge.sourceNodeId);
      const t = nodeNameById.get(edge.targetNodeId);
      if (s && t) {
        lines.push(`  ${s} ||--o{ ${t} : "${escapeMermaidLabel(edge.label || 'rel')}"`);
      }
    }
    return { output: lines.join('\n'), warnings };
  }

  const lines: string[] = ['flowchart TD'];
  const idMap = new Map<string, string>();

  page.nodes.forEach((node, idx) => {
    const mid = safeId(idx);
    idMap.set(node.id, mid);
    const label = escapeMermaidLabel(node.label);
    if (node.type === 'diamond' || node.type.startsWith('bpmn-gateway')) {
      lines.push(`  ${mid}{"${label}"}`);
    } else if (node.type === 'ellipse' || node.type.startsWith('bpmn-') && node.type.endsWith('event')) {
      lines.push(`  ${mid}(["${label}"])`);
    } else if (node.type === 'cylinder') {
      lines.push(`  ${mid}[("${label}")]`);
    } else {
      lines.push(`  ${mid}["${label}"]`);
    }
  });

  for (const edge of page.edges) {
    const s = idMap.get(edge.sourceNodeId);
    const t = idMap.get(edge.targetNodeId);
    if (!s || !t) continue;
    const arrow = edge.style.dashed ? '-.->' : '-->';
    const lbl = edge.label ? `|"${escapeMermaidLabel(edge.label)}"|` : '';
    lines.push(`  ${s} ${arrow}${lbl} ${t}`);
  }

  warnings.push(
    'Coordenadas exatas e estilos visuais customizados não são armazenados na sintaxe Mermaid padrão.'
  );
  return { output: lines.join('\n'), warnings };
}

function parseMermaidNodeToken(token: string): {
  key: string;
  label: string;
  type: NodeShapeType;
} {
  const trimmed = token.trim();
  // Stadium / ellipse: A(["Label"]) or A([Label])
  const stadium = trimmed.match(/^([a-zA-Z0-9_]+)\(\["?([^"\]]+)"?\]\)$/);
  if (stadium) return { key: stadium[1]!, label: stadium[2]!, type: 'ellipse' };

  // Diamond: A{"Label"} or A{Label}
  const diamond = trimmed.match(/^([a-zA-Z0-9_]+)\{"?([^"}]+)"?\}$/);
  if (diamond) return { key: diamond[1]!, label: diamond[2]!, type: 'diamond' };

  // Cylinder: A[("Label")]
  const cyl = trimmed.match(/^([a-zA-Z0-9_]+)\[\("?([^")]+)"?\)\]$/);
  if (cyl) return { key: cyl[1]!, label: cyl[2]!, type: 'cylinder' };

  // Rectangle: A["Label"] or A[Label]
  const rect = trimmed.match(/^([a-zA-Z0-9_]+)\["?([^"\]]+)"?\]$/);
  if (rect) return { key: rect[1]!, label: rect[2]!, type: 'rounded-rectangle' };

  // Bare identifier
  const bare = trimmed.match(/^([a-zA-Z0-9_]+)$/);
  if (bare) return { key: bare[1]!, label: bare[1]!, type: 'rounded-rectangle' };

  return { key: trimmed.replace(/\W+/g, '_'), label: trimmed, type: 'rounded-rectangle' };
}

export function parseMermaidToDiagram(
  mermaidText: string,
  layerId: string
): InteropResult<{ nodes: DiagramNode[]; edges: DiagramEdge[] }> {
  const warnings: string[] = [];
  const nodeMap = new Map<string, DiagramNode>();
  const edges: DiagramEdge[] = [];
  const rawLines = mermaidText.split('\n');

  const ensureNode = (token: string): DiagramNode => {
    const parsed = parseMermaidNodeToken(token);
    const existing = nodeMap.get(parsed.key);
    if (existing) {
      if (parsed.label !== parsed.key && existing.label === parsed.key) {
        existing.label = parsed.label;
        existing.type = parsed.type;
      }
      return existing;
    }
    const idx = nodeMap.size;
    const node = createNode({
      type: parsed.type,
      x: 100 + (idx % 3) * 240,
      y: 100 + Math.floor(idx / 3) * 150,
      layerId,
      label: parsed.label,
    });
    nodeMap.set(parsed.key, node);
    return node;
  };

  for (const raw of rawLines) {
    const line = raw.trim();
    if (!line || line.startsWith('%%') || /^(flowchart|graph)\s+/i.test(line)) {
      continue;
    }

    const edgeMatch = line.match(
      /^(.+?)\s*(-->|-.->|==>)(?:\|"?([^"|]+)"?\|)?\s*(.+)$/
    );
    if (edgeMatch) {
      const src = ensureNode(edgeMatch[1]!);
      const tgt = ensureNode(edgeMatch[4]!);
      edges.push(
        createEdge({
          sourceNodeId: src.id,
          targetNodeId: tgt.id,
          layerId,
          label: edgeMatch[3]?.trim() ?? '',
          dashed: edgeMatch[2] === '-.->',
        })
      );
      continue;
    }

    if (/^[a-zA-Z0-9_]+[\[{(\s]/.test(line)) {
      ensureNode(line);
      continue;
    }

    warnings.push(`Linha Mermaid preservada/ignorada na conversão visual: "${line.slice(0, 60)}"`);
  }

  warnings.push(
    'Edição Mermaid → Visual aplica posicionamento automático inicial; ajustes manuais de layout não são refletidos de volta no texto Mermaid.'
  );

  return {
    output: { nodes: Array.from(nodeMap.values()), edges },
    warnings,
  };
}
