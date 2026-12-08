import Dexie, { type EntityTable } from 'dexie';
import {
  createId,
  nowIso,
  type EntityId,
  type KadroDocument,
  type KadroProject,
} from '@kadro/core';
import type { StorageAdapter } from './adapter';

class KadroDexieDatabase extends Dexie {
  projects!: EntityTable<KadroProject, 'id'>;
  documents!: EntityTable<KadroDocument, 'id'>;

  constructor(dbName = 'kadro_local_db') {
    super(dbName);
    this.version(1).stores({
      projects: 'id, name, folder, favorite, updatedAt, *tags',
      documents: 'id, projectId, name, category, updatedAt, *tags',
    });
  }
}

/**
 * Offline-first browser storage backed by IndexedDB via Dexie.
 */
export class IndexedDbStorageAdapter implements StorageAdapter {
  private readonly db: KadroDexieDatabase;

  constructor(dbName = 'kadro_local_db') {
    this.db = new KadroDexieDatabase(dbName);
  }

  async listProjects(): Promise<KadroProject[]> {
    const items = await this.db.projects.orderBy('updatedAt').reverse().toArray();
    return items;
  }

  async getProject(id: EntityId): Promise<KadroProject | null> {
    const item = await this.db.projects.get(id);
    return item ?? null;
  }

  async saveProject(project: KadroProject): Promise<void> {
    await this.db.projects.put({
      ...project,
      updatedAt: nowIso(),
    });
  }

  async deleteProject(id: EntityId): Promise<void> {
    await this.db.transaction('rw', this.db.projects, this.db.documents, async () => {
      await this.db.documents.where('projectId').equals(id).delete();
      await this.db.projects.delete(id);
    });
  }

  async duplicateProject(id: EntityId): Promise<KadroProject | null> {
    const original = await this.db.projects.get(id);
    if (!original) return null;

    const now = nowIso();
    const copyProject: KadroProject = {
      ...structuredClone(original),
      id: createId('proj'),
      name: `${original.name} (Cópia)`,
      createdAt: now,
      updatedAt: now,
    };

    const originalDocs = await this.db.documents.where('projectId').equals(id).toArray();
    const copiedDocs: KadroDocument[] = originalDocs.map((doc) => ({
      ...structuredClone(doc),
      id: createId('doc'),
      projectId: copyProject.id,
      createdAt: now,
      updatedAt: now,
    }));

    await this.db.transaction('rw', this.db.projects, this.db.documents, async () => {
      await this.db.projects.put(copyProject);
      if (copiedDocs.length > 0) {
        await this.db.documents.bulkPut(copiedDocs);
      }
    });

    return copyProject;
  }

  async listDocuments(projectId?: EntityId): Promise<KadroDocument[]> {
    if (projectId) {
      const docs = await this.db.documents.where('projectId').equals(projectId).toArray();
      return docs.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }
    return this.db.documents.orderBy('updatedAt').reverse().toArray();
  }

  async getDocument(id: EntityId): Promise<KadroDocument | null> {
    const doc = await this.db.documents.get(id);
    return doc ?? null;
  }

  async saveDocument(doc: KadroDocument): Promise<void> {
    await this.db.documents.put({
      ...doc,
      updatedAt: nowIso(),
    });
  }

  async deleteDocument(id: EntityId): Promise<void> {
    await this.db.documents.delete(id);
  }

  async searchDocuments(query: string): Promise<KadroDocument[]> {
    const q = query.trim().toLowerCase();
    const all = await this.listDocuments();
    if (!q) return all;

    return all.filter((doc) => {
      if (doc.name.toLowerCase().includes(q)) return true;
      if (doc.tags.some((t) => t.toLowerCase().includes(q))) return true;
      return doc.pages.some(
        (page) =>
          page.name.toLowerCase().includes(q) ||
          page.nodes.some((n) => n.label.toLowerCase().includes(q))
      );
    });
  }
}
