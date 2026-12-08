import type { KadroDocument } from '@kadro/core';
import { extractDbTables, validateBpmnPage, validateDatabasePage } from '@kadro/diagrams';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function generateMarkdownDocumentation(doc: KadroDocument): string {
  const lines: string[] = [
    `# Documentação Técnica — ${doc.name}`,
    '',
    `- **Categoria:** \`${doc.category}\``,
    `- **Páginas:** ${doc.pages.length}`,
    `- **Atualizado em:** ${doc.updatedAt}`,
    '',
  ];

  for (const page of doc.pages) {
    lines.push(`## Página: ${page.name}`, '');
    lines.push(`- **Elementos:** ${page.nodes.length}`);
    lines.push(`- **Relacionamentos / Fluxos:** ${page.edges.length}`, '');

    // Data Dictionary
    const tables = extractDbTables(page);
    if (tables.length > 0) {
      lines.push('### Dicionário de Dados', '');
      for (const t of tables) {
        lines.push(`#### Tabela \`${t.tableName}\``, '');
        lines.push('| Coluna | Tipo | PK | FK | NOT NULL | UNIQUE | Referência |');
        lines.push('| :--- | :--- | :---: | :---: | :---: | :---: | :--- |');
        for (const col of t.columns) {
          lines.push(
            `| \`${col.name}\` | \`${col.dataType}\` | ${col.pk ? 'Sim' : '—'} | ${col.fk ? 'Sim' : '—'} | ${col.notNull ? 'Sim' : '—'} | ${col.unique ? 'Sim' : '—'} | ${col.references ? `\`${col.references}\`` : '—'} |`
          );
        }
        lines.push('');
      }
    }

    // UML Classes
    const classes = page.nodes.filter(
      (n) => n.type === 'uml-class' || n.type === 'uml-interface'
    );
    if (classes.length > 0) {
      lines.push('### Classes e Interfaces UML', '');
      for (const cls of classes) {
        const payload = (cls.semantic?.payload ?? {}) as {
          stereotype?: string;
          attributes?: string[];
          methods?: string[];
        };
        lines.push(
          `#### ${payload.stereotype ? `«${payload.stereotype}» ` : ''}${cls.label}`,
          ''
        );
        if ((payload.attributes?.length ?? 0) > 0) {
          lines.push('**Atributos:**');
          for (const a of payload.attributes!) lines.push(`- \`${a}\``);
          lines.push('');
        }
        if ((payload.methods?.length ?? 0) > 0) {
          lines.push('**Métodos:**');
          for (const m of payload.methods!) lines.push(`- \`${m}\``);
          lines.push('');
        }
      }
    }

    // Use Cases
    const useCases = page.nodes.filter((n) => n.type === 'uml-usecase');
    if (useCases.length > 0) {
      lines.push('### Casos de Uso', '');
      for (const uc of useCases) {
        lines.push(`- **${uc.label}**`);
      }
      lines.push('');
    }

    // Relationships
    if (page.edges.length > 0) {
      const nodeById = new Map(page.nodes.map((n) => [n.id, n]));
      lines.push('### Relacionamentos e Fluxos', '');
      lines.push('| Origem | Destino | Rótulo | Cardinalidade |');
      lines.push('| :--- | :--- | :--- | :--- |');
      for (const edge of page.edges) {
        const src = nodeById.get(edge.sourceNodeId)?.label ?? edge.sourceNodeId;
        const tgt = nodeById.get(edge.targetNodeId)?.label ?? edge.targetNodeId;
        const card =
          edge.sourceLabel || edge.targetLabel
            ? `${edge.sourceLabel ?? ''} → ${edge.targetLabel ?? ''}`.trim()
            : '—';
        lines.push(`| ${src} | ${tgt} | ${edge.label || '—'} | ${card} |`);
      }
      lines.push('');
    }

    // Validations
    const issues = [...validateDatabasePage(page), ...validateBpmnPage(page)];
    if (issues.length > 0) {
      lines.push('### Avisos de Validação Estrutural', '');
      for (const issue of issues) {
        lines.push(`- **[${issue.severity.toUpperCase()}]** (${issue.code}): ${issue.message}`);
      }
      lines.push('');
    }
  }

  return lines.join('\n').trim() + '\n';
}

export function generateHtmlDocumentation(doc: KadroDocument): string {
  const md = generateMarkdownDocumentation(doc);
  // Lightweight, self-contained HTML renderer (no external dependencies)
  const htmlBody = md
    .split('\n')
    .map((line) => {
      if (line.startsWith('#### ')) return `<h4>${escapeHtml(line.slice(5))}</h4>`;
      if (line.startsWith('### ')) return `<h3>${escapeHtml(line.slice(4))}</h3>`;
      if (line.startsWith('## ')) return `<h2>${escapeHtml(line.slice(3))}</h2>`;
      if (line.startsWith('# ')) return `<h1>${escapeHtml(line.slice(2))}</h1>`;
      if (line.startsWith('- ')) return `<li>${escapeHtml(line.slice(2))}</li>`;
      if (line.startsWith('| ')) return `<pre class="table-row">${escapeHtml(line)}</pre>`;
      if (!line.trim()) return '<br />';
      return `<p>${escapeHtml(line)}</p>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>Documentação — ${escapeHtml(doc.name)}</title>
  <style>
    body { font-family: Inter, system-ui, sans-serif; max-width: 920px; margin: 2rem auto; padding: 0 1.5rem; color: #0f172a; line-height: 1.6; }
    h1, h2, h3, h4 { color: #1e293b; margin-top: 1.5rem; }
    pre.table-row { font-family: "JetBrains Mono", monospace; font-size: 12px; margin: 0; background: #f8fafc; padding: 2px 6px; }
    li { margin-left: 1.25rem; }
    @media print { body { margin: 0; } }
  </style>
</head>
<body>
${htmlBody}
</body>
</html>`;
}
