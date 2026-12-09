import { Lock, Trash2, Unlock } from 'lucide-react';
import type { DiagramNode } from '@kadro/core';
import { useEditorStore } from '@kadro/engine';
import { CommentsPanel } from './CommentsPanel';
import { DbTableEditor } from './DbTableEditor';
import { InspectorField, InspectorInput, InspectorSection } from './InspectorControls';
import { UmlClassEditor } from './UmlClassEditor';

export function NodeInspector({ node }: { node: DiagramNode }) {
    const updateNode = useEditorStore((state) => state.updateNode);
    const deleteSelected = useEditorStore((state) => state.deleteSelectedNodes);
    const updateGeometry = (field: 'x' | 'y' | 'width' | 'height' | 'rotation', value: number) => {
        if (!Number.isFinite(value)) return;
        if ((field === 'width' || field === 'height') && value < 16) return;
        updateNode(node.id, (current) => ({ ...current, geometry: { ...current.geometry, [field]: value } }), 'Ajustar geometria');
    };
    const updateStyle = (field: 'fill' | 'stroke' | 'textColor' | 'opacity', value: string | number) => {
        updateNode(node.id, (current) => ({ ...current, style: { ...current.style, [field]: value } }), 'Alterar aparência');
    };

    return (
        <div className="space-y-4">
            <InspectorSection title="Propriedades">
                <div className="flex items-center justify-between gap-2">
                    <span className="truncate rounded bg-black/5 px-2 py-1 font-mono text-[10px] dark:bg-white/10">{node.type}</span>
                    <div className="flex shrink-0">
                        <button type="button" title={node.locked ? 'Desbloquear elemento' : 'Bloquear elemento'} aria-label={node.locked ? 'Desbloquear elemento' : 'Bloquear elemento'} onClick={() => updateNode(node.id, (current) => ({ ...current, locked: !current.locked }), 'Alternar bloqueio')} className="rounded p-1.5 hover:bg-black/5 dark:hover:bg-white/10">
                            {node.locked ? <Lock className="h-3.5 w-3.5 text-amber-500" /> : <Unlock className="h-3.5 w-3.5" />}
                        </button>
                        <button type="button" title="Excluir elemento" aria-label="Excluir elemento" onClick={deleteSelected} className="rounded p-1.5 hover:text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                </div>
                <InspectorField label="Texto">
                    <InspectorInput aria-label="Texto do elemento" value={node.label} disabled={node.locked} onChange={(event) => updateNode(node.id, (current) => ({ ...current, label: event.target.value }), 'Alterar texto')} />
                </InspectorField>
            </InspectorSection>

            <InspectorSection title="Geometria">
                <div className="grid grid-cols-2 gap-2">
                    {([['X', 'x'], ['Y', 'y'], ['Largura', 'width'], ['Altura', 'height'], ['Rotação °', 'rotation']] as const).map(([label, field]) => (
                        <InspectorField key={field} label={label}>
                            <InspectorInput aria-label={label} type="number" value={Math.round(node.geometry[field])} disabled={node.locked} onChange={(event) => updateGeometry(field, Number(event.target.value))} />
                        </InspectorField>
                    ))}
                </div>
            </InspectorSection>

            <InspectorSection title="Aparência">
                <div className="grid grid-cols-3 gap-2">
                    {([['Fundo', 'fill', '#ffffff'], ['Borda', 'stroke', '#2563eb'], ['Texto', 'textColor', '#0f172a']] as const).map(([label, field, fallback]) => (
                        <InspectorField key={field} label={label}>
                            <input aria-label={`Cor de ${label.toLowerCase()}`} type="color" value={node.style[field] === 'transparent' ? fallback : node.style[field]} disabled={node.locked} onChange={(event) => updateStyle(field, event.target.value)} className="h-8 w-full cursor-pointer rounded border" style={{ borderColor: 'var(--kadro-border)' }} />
                        </InspectorField>
                    ))}
                </div>
                <InspectorField label={`Opacidade (${Math.round(node.style.opacity * 100)}%)`}>
                    <input aria-label="Opacidade" type="range" min={0.1} max={1} step={0.05} value={node.style.opacity} disabled={node.locked} onChange={(event) => updateStyle('opacity', Number(event.target.value))} className="w-full" />
                </InspectorField>
            </InspectorSection>

            {node.type === 'db-table' && <DbTableEditor node={node} />}
            {(node.type === 'uml-class' || node.type === 'uml-interface') && <UmlClassEditor node={node} />}
            <CommentsPanel node={node} />
        </div>
    );
}
