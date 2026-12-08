import {
  createId,
  nowIso,
  parseKadroDocument,
  type EntityId,
  type KadroDocument,
  type KadroProject,
} from '@kadro/core';

export interface StorageAdapter {
  listProjects(): Promise<KadroProject[]>;
  getProject(id: EntityId): Promise<KadroProject | null>;
  saveProject(project: KadroProject): Promise<void>;
  deleteProject(id: EntityId): Promise<void>;
  duplicateProject(id: EntityId): Promise<KadroProject | null>;

  listDocuments(projectId?: EntityId): Promise<KadroDocument[]>;
  getDocument(id: EntityId): Promise<KadroDocument | null>;
  saveDocument(doc: KadroDocument): Promise<void>;
  deleteDocument(id: EntityId): Promise<void>;

  searchDocuments(query: string): Promise<KadroDocument[]>;
}

export function serializeDocumentToKadroJson(doc: KadroDocument): string {
  return JSON.stringify(doc, null, 2);
}

export interface ImportDocumentResult {
  ok: boolean;
  document?: KadroDocument;
  error?: string;
}

/**
 * Safely parses and validates a `.kadro` JSON string, assigning a fresh ID
 * and binding it to `targetProjectId` so imports never overwrite existing docs unexpectedly.
 */
export function deserializeKadroDocumentJson(
  rawJson: string,
  targetProjectId: EntityId
): ImportDocumentResult {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'JSON inválido ou corrompido.' };
  }

  const validation = parseKadroDocument(parsedJson);
  if (!validation.ok || !validation.data) {
    return { ok: false, error: validation.error ?? 'Formato de documento inválido.' };
  }

  const now = nowIso();
  const imported: KadroDocument = {
    ...validation.data,
    id: createId('doc'),
    projectId: targetProjectId,
    createdAt: now,
    updatedAt: now,
  };

  return { ok: true, document: imported };
}
