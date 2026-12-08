import type { DiagramPage } from '@kadro/core';

export interface KadroExporterPlugin {
  id: string;
  label: string;
  extension: string;
  exportPage: (page: DiagramPage) => string;
}

export interface KadroPluginManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  exporters?: KadroExporterPlugin[];
}

export class PluginRegistry {
  private plugins = new Map<string, KadroPluginManifest>();

  register(plugin: KadroPluginManifest): void {
    this.plugins.set(plugin.id, plugin);
  }

  unregister(pluginId: string): void {
    this.plugins.delete(pluginId);
  }

  listPlugins(): KadroPluginManifest[] {
    return Array.from(this.plugins.values());
  }

  listExporters(): KadroExporterPlugin[] {
    return this.listPlugins().flatMap((p) => p.exporters ?? []);
  }
}

export type AiProviderKind = 'ollama-local' | 'openai-compatible';

export interface AiProviderConfig {
  enabled: boolean;
  provider: AiProviderKind;
  endpoint: string;
  model: string;
  apiKey?: string;
}

export const DEFAULT_AI_CONFIG: AiProviderConfig = {
  enabled: false,
  provider: 'ollama-local',
  endpoint: 'http://localhost:11434/api/generate',
  model: 'llama3.2',
};

export const AI_ENGINEERING_DISCLAIMER =
  'Aviso: sugestões geradas por IA são apenas auxiliares e não substituem validação formal de engenharia ou revisão técnica.';

export interface AiPromptResult {
  ok: boolean;
  content?: string;
  disclaimer: string;
  error?: string;
}

/**
 * Optional, opt-in AI helper supporting local Ollama or OpenAI-compatible endpoints.
 * Never called automatically; requires explicit user activation.
 */
export async function runOptionalAiPrompt(
  config: AiProviderConfig,
  prompt: string
): Promise<AiPromptResult> {
  if (!config.enabled) {
    return {
      ok: false,
      disclaimer: AI_ENGINEERING_DISCLAIMER,
      error: 'Integração de IA está desativada. Ative-a explicitamente nas configurações.',
    };
  }

  try {
    if (config.provider === 'ollama-local') {
      const res = await fetch(config.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: config.model, prompt, stream: false }),
      });
      if (!res.ok) {
        return {
          ok: false,
          disclaimer: AI_ENGINEERING_DISCLAIMER,
          error: `Ollama respondeu com HTTP ${res.status}. Verifique se o serviço local está ativo.`,
        };
      }
      const data = (await res.json()) as { response?: string };
      return {
        ok: true,
        content: data.response ?? '',
        disclaimer: AI_ENGINEERING_DISCLAIMER,
      };
    }

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (config.apiKey) headers.Authorization = `Bearer ${config.apiKey}`;
    const res = await fetch(config.endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: config.model,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    if (!res.ok) {
      return {
        ok: false,
        disclaimer: AI_ENGINEERING_DISCLAIMER,
        error: `Endpoint respondeu com HTTP ${res.status}.`,
      };
    }
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return {
      ok: true,
      content: data.choices?.[0]?.message?.content ?? '',
      disclaimer: AI_ENGINEERING_DISCLAIMER,
    };
  } catch (err) {
    return {
      ok: false,
      disclaimer: AI_ENGINEERING_DISCLAIMER,
      error: err instanceof Error ? err.message : 'Erro de conexão com o provedor de IA.',
    };
  }
}
