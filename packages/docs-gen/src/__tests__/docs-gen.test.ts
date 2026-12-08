import { describe, expect, it } from 'vitest';
import { createDefaultDocument } from '@kadro/core';
import { DIAGRAM_TEMPLATES } from '@kadro/diagrams';
import { generateHtmlDocumentation, generateMarkdownDocumentation } from '../index';

describe('@kadro/docs-gen — technical documentation generator', () => {
  it('generates Markdown and standalone HTML documentation from ER model', () => {
    const doc = createDefaultDocument('proj_1', 'Sistema de Pedidos', 'er-database');
    const page = doc.pages[0]!;
    const built = DIAGRAM_TEMPLATES.find((t) => t.id === 'tpl-db-orders')!.build(
      page.layers[0]!.id
    );
    page.nodes = built.nodes;
    page.edges = built.edges;

    const md = generateMarkdownDocumentation(doc);
    expect(md).toContain('# Documentação Técnica — Sistema de Pedidos');
    expect(md).toContain('### Dicionário de Dados');
    expect(md).toContain('`clientes`');
    expect(md).toContain('`pedidos`');

    const html = generateHtmlDocumentation(doc);
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('Sistema de Pedidos');
  });
});
