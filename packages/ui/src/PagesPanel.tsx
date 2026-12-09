import { Plus, Trash2 } from 'lucide-react';
import { useEditorStore } from '@kadro/engine';

export function PagesPanel() {
    const document = useEditorStore((state) => state.document);
    const setActivePage = useEditorStore((state) => state.setActivePage);
    const addPage = useEditorStore((state) => state.addPage);
    const deletePage = useEditorStore((state) => state.deletePage);

    if (!document) return null;
    return (
        <section className="border-t pt-3" style={{ borderColor: 'var(--kadro-border)' }}>
            <div className="mb-2 flex items-center justify-between">
                <h2 className="text-[11px] font-semibold uppercase tracking-wider opacity-70">
                    Páginas ({document.pages.length})
                </h2>
                <button type="button" title="Nova página" aria-label="Nova página" onClick={() => addPage()} className="rounded p-1 hover:bg-black/5 dark:hover:bg-white/10">
                    <Plus className="h-3.5 w-3.5" />
                </button>
            </div>
            <ul className="space-y-1">
                {document.pages.map((page) => {
                    const active = page.id === document.activePageId;
                    return (
                        <li key={page.id} className="flex items-center rounded px-2 py-1.5 text-xs" style={{ backgroundColor: active ? 'var(--kadro-elevated)' : 'transparent', fontWeight: active ? 600 : 400 }}>
                            <button type="button" onClick={() => setActivePage(page.id)} className="min-w-0 flex-1 truncate text-left">
                                {page.name}
                            </button>
                            <button type="button" title="Excluir página" aria-label={`Excluir ${page.name}`} disabled={document.pages.length === 1} onClick={() => deletePage(page.id)} className="rounded p-1 opacity-60 hover:text-red-500 disabled:opacity-20">
                                <Trash2 className="h-3 w-3" />
                            </button>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
