import {
  createId,
  nowIso,
  type EntityId,
  type KadroDocument,
  type KadroProject,
} from '@kadro/core';
import type { StorageAdapter } from './adapter';

function deepClone<T>(value: T): T {
  return structuredClone(value);
}

/**
 * In-memory StorageAdapter used for automated tests and SSR/non-browser environments.
 */
export class MemoryStorageAdapter implements StorageAdapter {
  private projects = new Map<EntityId, KadroProject>();
  private documents = new Map<EntityId, KadroDocument>();

  async listProjects(): Promise<KadroProject[]> {
    return Array.from(this.projects.values())
      .map(deepClone)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async getProject(id: EntityId): Promise<KadroProject | null> {
    const project = this.projects.get(id);
    return project ? deepClone(project) : null;
  }

  async saveProject(project: KadroProject): Promise<void> {
    this.projects.set(project.id, deepClone({ ...project, updatedAt: nowIso() }));
  }

  async deleteProject(id: EntityId): Promise<void> {
    this.projects.delete(id);
    for (const [docId, doc] of this.documents.entries()) {
      if (doc.projectId === id) {
        this.documents.delete(docId);
      }
    }
  }

  async duplicateProject(id: EntityId): Promise<KadroProject | null> {
    const original = this.projects.get(id);
    if (!original) return null;

    const now = nowIso();
    const copyProject: KadroProject = {
      ...deepClone(original),
      id: createId('proj'),
      name: `${original.name} (Cópia)`,
      createdAt: now,
      updatedAt: now,
    };
    this.projects.set(copyProject.id, copyProject);

    for (const doc of this.documents.values()) {
      if (doc.projectId === id) {
        const copyDoc: KadroDocument = {
          ...deepClone(doc),
          id: createId('doc'),
          projectId: copyProject.id,
          createdAt: now,
          updatedAt: now,
        };
        this.documents.set(copyDoc.id, copyDoc);
      }
    }

    return deepClone(copyProject);
  }

  async listDocuments(projectId?: EntityId): Promise<KadroDocument[]> {
    const all = Array.from(this.documents.values());
    const filtered = projectId ? all.filter((d) => d.projectId === projectId) : all;
    return filtered.map(deepClone).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async getDocument(id: EntityId): Promise<KadroDocument | null> {
    const doc = this.documents.get(id);
    return doc ? deepClone(doc) : null;
  }

  async saveDocument(doc: KadroDocument): Promise<void> {
    this.documents.set(doc.id, deepClone({ ...doc, updatedAt: nowIso() }));
  }

  async deleteDocument(id: EntityId): Promise<void> {
    this.documents.delete(id);
  }

  async searchDocuments(query: string): Promise<KadroDocument[]> {
    const q = query.trim().toLowerCase();
    if (!q) return this.listDocuments();

    return Array.from(this.documents.values())
      .filter((doc) => {
        if (doc.name.toLowerCase().includes(q)) return true;
        if (doc.tags.some((t) => t.toLowerCase().includes(q))) return true;
        return doc.pages.some(
          (page) =>
            page.name.toLowerCase().includes(q) ||
            page.nodes.some((n) => n.label.toLowerCase().includes(q))
        );
      })
      .map(deepClone)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
}
