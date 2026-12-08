import { describe, expect, it } from 'vitest';
import { createDefaultDocument, createDefaultProject, createNode } from '@kadro/core';
import {
  MemoryStorageAdapter,
  deserializeKadroDocumentJson,
  serializeDocumentToKadroJson,
} from '../index';

describe('@kadro/storage — MemoryStorageAdapter & .kadro serialization', () => {
  it('saves, lists, searches, duplicates and cascade-deletes projects and documents', async () => {
    const storage = new MemoryStorageAdapter();
    const project = createDefaultProject('Sistema ERP', 'Modelagem principal');
    await storage.saveProject(project);

    const doc = createDefaultDocument(project.id, 'Arquitetura de Pagamentos', 'software-architecture');
    const firstPage = doc.pages[0]!;
    const layerId = firstPage.layers[0]!.id;
    firstPage.nodes.push(
      createNode({ type: 'rectangle', x: 100, y: 100, layerId, label: 'Gateway PIX' })
    );
    await storage.saveDocument(doc);

    const projects = await storage.listProjects();
    expect(projects).toHaveLength(1);

    const foundByNodeLabel = await storage.searchDocuments('gateway pix');
    expect(foundByNodeLabel).toHaveLength(1);
    expect(foundByNodeLabel[0]?.id).toBe(doc.id);

    const duplicate = await storage.duplicateProject(project.id);
    expect(duplicate).not.toBeNull();
    expect(duplicate?.name).toBe('Sistema ERP (Cópia)');
    const dupDocs = await storage.listDocuments(duplicate!.id);
    expect(dupDocs).toHaveLength(1);
    expect(dupDocs[0]?.id).not.toBe(doc.id);

    await storage.deleteProject(project.id);
    expect(await storage.getProject(project.id)).toBeNull();
    expect(await storage.listDocuments(project.id)).toHaveLength(0);
    // Duplicate remains intact
    expect(await storage.listDocuments(duplicate!.id)).toHaveLength(1);
  });

  it('validates .kadro JSON on import and rejects malformed payloads', () => {
    const doc = createDefaultDocument('proj_a', 'Fluxo Seguro', 'flowchart');
    const raw = serializeDocumentToKadroJson(doc);

    const imported = deserializeKadroDocumentJson(raw, 'proj_b');
    expect(imported.ok).toBe(true);
    expect(imported.document?.projectId).toBe('proj_b');
    expect(imported.document?.id).not.toBe(doc.id);

    const invalidJson = deserializeKadroDocumentJson('{invalid', 'proj_b');
    expect(invalidJson.ok).toBe(false);

    const invalidSchema = deserializeKadroDocumentJson('{"schemaVersion": 999}', 'proj_b');
    expect(invalidSchema.ok).toBe(false);
  });
});
