import { describe, expect, it } from 'vitest';
import { DEFAULT_AI_CONFIG, PluginRegistry, runOptionalAiPrompt } from '../index';

describe('@kadro/plugins — registry & opt-in AI guard', () => {
  it('registers and lists plugin exporters', () => {
    const registry = new PluginRegistry();
    registry.register({
      id: 'dot-exporter',
      name: 'Graphviz DOT',
      version: '0.1.0',
      description: 'Exporta grafo para DOT',
      exporters: [
        {
          id: 'dot',
          label: 'Graphviz DOT',
          extension: 'dot',
          exportPage: (page) => `digraph "${page.name}" {}`,
        },
      ],
    });
    expect(registry.listPlugins()).toHaveLength(1);
    expect(registry.listExporters()).toHaveLength(1);
  });

  it('refuses AI calls unless explicitly enabled by the user', async () => {
    const res = await runOptionalAiPrompt(DEFAULT_AI_CONFIG, 'Gere um fluxograma');
    expect(res.ok).toBe(false);
    expect(res.disclaimer).toContain('não substituem validação formal');
  });
});
