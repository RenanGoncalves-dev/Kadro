import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createDefaultDocument,
  createDefaultProject,
  createNode,
  type EntityId,
  type KadroDocument,
  type KadroProject,
} from '@kadro/core';
import { CanvasViewport, useEditorStore } from '@kadro/engine';
import {
  deserializeKadroDocumentJson,
  serializeDocumentToKadroJson,
  type StorageAdapter,
} from '@kadro/storage';
import { CodeSyncPanel } from './CodeSyncPanel';
import { LeftSidebar } from './LeftSidebar';
import { RightInspector } from './RightInspector';
import { StatusBar } from './StatusBar';
import { ThemeProvider } from './ThemeProvider';
import { TopBar } from './TopBar';
import { WorkspaceModals } from './WorkspaceModals';
import type { WorkspaceModal, WorkspaceMode } from './workspace-types';

interface KadroWorkspaceProps {
  storage: StorageAdapter;
}

export function KadroWorkspace({ storage }: KadroWorkspaceProps) {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [mode, setMode] = useState<WorkspaceMode>('visual');
  const [activeModal, setActiveModal] = useState<WorkspaceModal | null>(null);
  const [projects, setProjects] = useState<KadroProject[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<EntityId | null>(null);
  const [documents, setDocuments] = useState<KadroDocument[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [notice, setNotice] = useState<{ kind: 'info' | 'error'; text: string } | null>(
    null
  );

  const activeDoc = useEditorStore((s) => s.document);
  const dirty = useEditorStore((s) => s.dirty);
  const loadDocument = useEditorStore((s) => s.loadDocument);
  const markSaved = useEditorStore((s) => s.markSaved);
  const fitToContent = useEditorStore((s) => s.fitToContent);
  const focusNode = useEditorStore((s) => s.focusNode);

  const showNotice = useCallback((kind: 'info' | 'error', text: string) => {
    setNotice({ kind, text });
    window.setTimeout(() => setNotice(null), 4000);
  }, []);

  const refreshDocuments = useCallback(
    async (projectId: EntityId, query: string) => {
      const list = query.trim()
        ? (await storage.searchDocuments(query)).filter((d) => d.projectId === projectId)
        : await storage.listDocuments(projectId);
      setDocuments(list);
      return list;
    },
    [storage]
  );

  // Bootstrap initial project and starter diagram on first launch
  useEffect(() => {
    let cancelled = false;
    async function init() {
      let existingProjects = await storage.listProjects();
      if (existingProjects.length === 0) {
        const starterProject = createDefaultProject(
          'Projeto Inicial',
          'Workspace local criado automaticamente.'
        );
        const starterDoc = createDefaultDocument(
          starterProject.id,
          'Fluxo de Exemplo',
          'flowchart'
        );
        const firstPage = starterDoc.pages[0]!;
        const layerId = firstPage.layers[0]!.id;
        firstPage.nodes.push(
          createNode({ type: 'ellipse', x: 120, y: 120, layerId, label: 'Início' }),
          createNode({
            type: 'rounded-rectangle',
            x: 320,
            y: 120,
            layerId,
            label: 'Modelar no Kadro',
          }),
          createNode({ type: 'diamond', x: 540, y: 110, layerId, label: 'Validado?' })
        );
        await storage.saveProject(starterProject);
        await storage.saveDocument(starterDoc);
        existingProjects = [starterProject];
      }

      if (cancelled) return;
      setProjects(existingProjects);
      const firstProject = existingProjects[0]!;
      setActiveProjectId(firstProject.id);

      let projectDocs = await storage.listDocuments(firstProject.id);
      if (projectDocs.length === 0) {
        const doc = createDefaultDocument(firstProject.id, 'Novo Diagrama');
        await storage.saveDocument(doc);
        projectDocs = [doc];
      }

      if (cancelled) return;
      setDocuments(projectDocs);
      loadDocument(projectDocs[0]!);
    }

    void init();
    return () => {
      cancelled = true;
    };
  }, [loadDocument, storage]);

  // Debounced auto-save to local IndexedDB
  useEffect(() => {
    if (!dirty || !activeDoc) return;
    const timer = window.setTimeout(() => {
      void storage.saveDocument(activeDoc).then(() => {
        markSaved();
        if (activeProjectId) {
          void refreshDocuments(activeProjectId, searchQuery);
        }
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [activeDoc, activeProjectId, dirty, markSaved, refreshDocuments, searchQuery, storage]);

  // Search filtering
  useEffect(() => {
    if (!activeProjectId) return;
    void refreshDocuments(activeProjectId, searchQuery);
  }, [activeProjectId, refreshDocuments, searchQuery]);

  const handleSelectProject = async (projectId: EntityId) => {
    setActiveProjectId(projectId);
    setSearchQuery('');
    let list = await storage.listDocuments(projectId);
    if (list.length === 0) {
      const doc = createDefaultDocument(projectId, 'Diagrama 1');
      await storage.saveDocument(doc);
      list = [doc];
    }
    setDocuments(list);
    loadDocument(list[0]!);
  };

  const handleCreateProject = async () => {
    const project = createDefaultProject(`Projeto ${projects.length + 1}`);
    const doc = createDefaultDocument(project.id, 'Diagrama Inicial');
    await storage.saveProject(project);
    await storage.saveDocument(doc);
    const updatedProjects = await storage.listProjects();
    setProjects(updatedProjects);
    setActiveProjectId(project.id);
    setDocuments([doc]);
    loadDocument(doc);
    showNotice('info', `Projeto "${project.name}" criado localmente.`);
  };

  const handleDuplicateProject = async (projectId: EntityId) => {
    const copy = await storage.duplicateProject(projectId);
    if (!copy) return;
    const updatedProjects = await storage.listProjects();
    setProjects(updatedProjects);
    await handleSelectProject(copy.id);
    showNotice('info', `Projeto duplicado: "${copy.name}".`);
  };

  const handleDeleteProject = async (projectId: EntityId) => {
    if (projects.length <= 1) return;
    await storage.deleteProject(projectId);
    const remaining = await storage.listProjects();
    setProjects(remaining);
    if (activeProjectId === projectId && remaining[0]) {
      await handleSelectProject(remaining[0].id);
    }
  };

  const handleCreateDocument = async () => {
    if (!activeProjectId) return;
    const doc = createDefaultDocument(
      activeProjectId,
      `Diagrama ${documents.length + 1}`
    );
    await storage.saveDocument(doc);
    await refreshDocuments(activeProjectId, searchQuery);
    loadDocument(doc);
  };

  const handleSelectDocument = async (docId: EntityId) => {
    const doc = await storage.getDocument(docId);
    if (doc) loadDocument(doc);
  };

  const handleDeleteDocument = async (docId: EntityId) => {
    if (!activeProjectId || documents.length <= 1) return;
    await storage.deleteDocument(docId);
    const remaining = await refreshDocuments(activeProjectId, searchQuery);
    if (activeDoc?.id === docId && remaining[0]) {
      loadDocument(remaining[0]);
    }
  };

  const handleExportKadro = () => {
    if (!activeDoc) return;
    const json = serializeDocumentToKadroJson(activeDoc);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeDoc.name.toLowerCase().replace(/[^a-z0-9-_]+/gi, '-') || 'diagrama'}.kadro`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('info', 'Arquivo .kadro exportado com sucesso.');
  };

  const handleImportKadro = async (file: File) => {
    if (!activeProjectId) return;
    const raw = await file.text();
    const result = deserializeKadroDocumentJson(raw, activeProjectId);
    if (!result.ok || !result.document) {
      showNotice('error', `Falha ao importar: ${result.error}`);
      return;
    }
    await storage.saveDocument(result.document);
    await refreshDocuments(activeProjectId, searchQuery);
    loadDocument(result.document);
    showNotice('info', `Diagrama "${result.document.name}" importado.`);
  };

  const handleFocusNode = (nodeId: EntityId) => {
    if (mode === 'code') setMode('visual');
    const rect = canvasHostRef.current?.getBoundingClientRect();
    focusNode(nodeId, rect?.width ?? 900, rect?.height ?? 600);
  };

  const handleFitToContent = () => {
    const rect = canvasHostRef.current?.getBoundingClientRect();
    if (!rect) return;
    fitToContent(rect.width, rect.height);
  };

  return (
    <ThemeProvider>
      <div
        className="flex h-screen w-screen flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--kadro-canvas-bg)',
          color: 'var(--kadro-text)',
        }}
      >
        <TopBar
          mode={mode}
          onModeChange={setMode}
          onOpenModal={setActiveModal}
          onExportKadro={handleExportKadro}
          onImportKadro={handleImportKadro}
        />

        <div className="relative flex flex-1 min-h-0">
          <LeftSidebar
            projects={projects}
            activeProjectId={activeProjectId}
            documents={documents}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectProject={handleSelectProject}
            onCreateProject={handleCreateProject}
            onDuplicateProject={handleDuplicateProject}
            onDeleteProject={handleDeleteProject}
            onSelectDocument={handleSelectDocument}
            onCreateDocument={handleCreateDocument}
            onDeleteDocument={handleDeleteDocument}
            onFocusNode={handleFocusNode}
          />

          <main className="relative flex min-w-0 flex-1">
            {mode === 'code' && <CodeSyncPanel />}
            {mode !== 'code' && (
              <div
                ref={canvasHostRef}
                className={`relative min-w-0 flex-1 ${mode === 'split' ? 'border-l' : ''}`}
                style={{ borderColor: 'var(--kadro-border)' }}
              >
                <CanvasViewport svgElementRef={svgRef} />
              </div>
            )}
            {mode === 'split' && (
              <div className="w-1/2 min-w-0">
                <CodeSyncPanel />
              </div>
            )}

            {notice && (
              <div
                role="status"
                className={`absolute bottom-4 left-1/2 -translate-x-1/2 rounded-md px-3 py-1.5 text-xs font-medium text-white shadow-lg ${notice.kind === 'error' ? 'bg-red-600' : 'bg-slate-800'
                  }`}
              >
                {notice.text}
              </div>
            )}
          </main>

          <RightInspector onFocusNode={handleFocusNode} />
        </div>

        <WorkspaceModals
          activeModal={activeModal}
          svgRef={svgRef}
          onExportKadro={handleExportKadro}
          onClose={() => setActiveModal(null)}
        />

        <StatusBar onFitToContent={handleFitToContent} />
      </div>
    </ThemeProvider>
  );
}
