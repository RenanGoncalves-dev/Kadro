import { describe, expect, it } from 'vitest';
import { createDefaultPage } from '@kadro/core';
import {
  DIAGRAM_TEMPLATES,
  SHAPE_CATALOG,
  validateBpmnPage,
  validateDatabasePage,
} from '../index';

describe('@kadro/diagrams — catalog, templates & validators', () => {
  it('provides shape categories and valid templates', () => {
    expect(SHAPE_CATALOG.length).toBeGreaterThanOrEqual(5);
    expect(DIAGRAM_TEMPLATES.length).toBeGreaterThanOrEqual(4);

    for (const tpl of DIAGRAM_TEMPLATES) {
      const built = tpl.build('layer_1');
      expect(built.nodes.length).toBeGreaterThan(0);
    }
  });

  it('validates BPMN 2.0 template cleanly and catches missing start/end events', () => {
    const page = createDefaultPage('BPMN');
    const tpl = DIAGRAM_TEMPLATES.find((t) => t.id === 'tpl-bpmn-support')!;
    const built = tpl.build(page.layers[0]!.id);
    page.nodes = built.nodes;
    page.edges = built.edges;
    expect(validateBpmnPage(page)).toHaveLength(0);

    // Remove start event -> should report BPMN_NO_START
    page.nodes = page.nodes.filter((n) => n.type !== 'bpmn-start-event');
    const issues = validateBpmnPage(page);
    expect(issues.some((i) => i.code === 'BPMN_NO_START')).toBe(true);
  });

  it('validates database tables for PK presence', () => {
    const page = createDefaultPage('ER');
    const tpl = DIAGRAM_TEMPLATES.find((t) => t.id === 'tpl-db-orders')!;
    const built = tpl.build(page.layers[0]!.id);
    page.nodes = built.nodes;
    page.edges = built.edges;
    expect(validateDatabasePage(page)).toHaveLength(0);
  });
});
