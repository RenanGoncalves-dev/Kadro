import type { DiagramPage } from '@kadro/core';
import type { InteropResult } from './sql';

export function generatePlantUml(page: DiagramPage): InteropResult<string> {
  const lines: string[] = ['@startuml', "' Gerado pelo Kadro", ''];
  const aliasById = new Map<string, string>();

  page.nodes.forEach((node, idx) => {
    const alias = `E${idx + 1}`;
    aliasById.set(node.id, alias);

    if (node.type === 'uml-class' || node.type === 'uml-interface') {
      const kw = node.type === 'uml-interface' ? 'interface' : 'class';
      const payload = (node.semantic?.payload ?? {}) as {
        attributes?: string[];
        methods?: string[];
      };
      lines.push(`${kw} "${node.label}" as ${alias} {`);
      for (const a of payload.attributes ?? []) lines.push(`  ${a}`);
      for (const m of payload.methods ?? []) lines.push(`  ${m}`);
      lines.push('}');
    } else if (node.type === 'uml-actor') {
      lines.push(`actor "${node.label}" as ${alias}`);
    } else if (node.type === 'uml-usecase') {
      lines.push(`usecase "${node.label}" as ${alias}`);
    } else if (node.type === 'db-table') {
      lines.push(`entity "${node.label}" as ${alias} {`);
      const cols = (node.semantic?.payload?.columns ?? []) as Array<{
        name: string;
        dataType: string;
        pk?: boolean;
      }>;
      for (const c of cols) {
        lines.push(`  ${c.pk ? '*' : ''}${c.name} : ${c.dataType}`);
      }
      lines.push('}');
    } else {
      lines.push(`rectangle "${node.label}" as ${alias}`);
    }
  });

  lines.push('');
  for (const edge of page.edges) {
    const s = aliasById.get(edge.sourceNodeId);
    const t = aliasById.get(edge.targetNodeId);
    if (!s || !t) continue;
    const arrow = edge.style.dashed ? '..>' : '-->';
    const lbl = edge.label ? ` : ${edge.label}` : '';
    lines.push(`${s} ${arrow} ${t}${lbl}`);
  }

  lines.push('', '@enduml');
  return { output: lines.join('\n'), warnings: [] };
}
