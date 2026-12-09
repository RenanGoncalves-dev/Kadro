import { Eye, EyeOff, Lock, Plus, Trash2, Unlock } from 'lucide-react';
import { selectActivePage, useEditorStore } from '@kadro/engine';

export function LayersPanel() {
    const page = useEditorStore(selectActivePage);
    const addLayer = useEditorStore((state) => state.addLayer);
    const toggleVisibility = useEditorStore((state) => state.toggleLayerVisibility);
    const toggleLock = useEditorStore((state) => state.toggleLayerLock);
    const deleteLayer = useEditorStore((state) => state.deleteLayer);

    if (!page) return null;
    return (
        <section>
            <div className="mb-2 flex items-center justify-between">
                <h2 className="text-[11px] font-semibold uppercase tracking-wider opacity-70">
                    Camadas ({page.layers.length})
                </h2>
                <button type="button" title="Nova camada" aria-label="Nova camada" onClick={() => addLayer()} className="rounded p-1 hover:bg-black/5 dark:hover:bg-white/10">
                    <Plus className="h-3.5 w-3.5" />
                </button>
            </div>
            <ul className="space-y-1.5">
                {[...page.layers].sort((a, b) => b.order - a.order).map((layer) => {
                    const count = page.nodes.filter((node) => node.layerId === layer.id).length;
                    return (
                        <li key={layer.id} className="rounded-md border px-2 py-1.5" style={{ borderColor: 'var(--kadro-border)', backgroundColor: 'var(--kadro-elevated)' }}>
                            <div className="flex items-center gap-1">
                                <span className={`min-w-0 flex-1 truncate text-xs ${layer.visible ? '' : 'opacity-50'}`} title={layer.name}>
                                    {layer.name}
                                </span>
                                <button type="button" title={layer.visible ? 'Ocultar camada' : 'Exibir camada'} aria-label={layer.visible ? `Ocultar ${layer.name}` : `Exibir ${layer.name}`} onClick={() => toggleVisibility(layer.id)} className="rounded p-1 hover:bg-black/5 dark:hover:bg-white/10">
                                    {layer.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                                </button>
                                <button type="button" title={layer.locked ? 'Desbloquear camada' : 'Bloquear camada'} aria-label={layer.locked ? `Desbloquear ${layer.name}` : `Bloquear ${layer.name}`} onClick={() => toggleLock(layer.id)} className="rounded p-1 hover:bg-black/5 dark:hover:bg-white/10">
                                    {layer.locked ? <Lock className="h-3.5 w-3.5 text-amber-500" /> : <Unlock className="h-3.5 w-3.5" />}
                                </button>
                                <button type="button" title={page.layers.length === 1 ? 'A página precisa de uma camada' : 'Excluir camada'} aria-label={`Excluir ${layer.name}`} disabled={page.layers.length === 1} onClick={() => deleteLayer(layer.id)} className="rounded p-1 hover:text-red-500 disabled:opacity-30">
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </div>
                            <span className="mt-0.5 block text-[10px] opacity-60">{count} {count === 1 ? 'elemento' : 'elementos'}</span>
                        </li>
                    );
                })}
            </ul>
            <p className="mt-3 text-[11px] leading-relaxed opacity-70">Ao excluir uma camada, seus elementos são movidos para a primeira camada restante.</p>
        </section>
    );
}
