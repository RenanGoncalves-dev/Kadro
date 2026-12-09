import {
    AlignCenterHorizontal,
    AlignCenterVertical,
    AlignEndHorizontal,
    AlignEndVertical,
    AlignStartHorizontal,
    AlignStartVertical,
    Group,
    Trash2,
    Ungroup,
} from 'lucide-react';
import type { AlignDirection } from '@kadro/engine';
import { useEditorStore } from '@kadro/engine';
import { InspectorSection } from './InspectorControls';

const ALIGN_ACTIONS: Array<{ direction: AlignDirection; label: string; icon: typeof Group }> = [
    { direction: 'left', label: 'Alinhar à esquerda', icon: AlignStartVertical },
    { direction: 'center', label: 'Centralizar horizontalmente', icon: AlignCenterVertical },
    { direction: 'right', label: 'Alinhar à direita', icon: AlignEndVertical },
    { direction: 'top', label: 'Alinhar ao topo', icon: AlignStartHorizontal },
    { direction: 'middle', label: 'Centralizar verticalmente', icon: AlignCenterHorizontal },
    { direction: 'bottom', label: 'Alinhar à base', icon: AlignEndHorizontal },
];

export function MultiSelectionInspector({ count }: { count: number }) {
    const alignSelected = useEditorStore((state) => state.alignSelected);
    const distributeSelected = useEditorStore((state) => state.distributeSelected);
    const groupSelected = useEditorStore((state) => state.groupSelected);
    const ungroupSelected = useEditorStore((state) => state.ungroupSelected);
    const deleteSelected = useEditorStore((state) => state.deleteSelectedNodes);

    return (
        <div className="space-y-4">
            <InspectorSection title={`${count} elementos selecionados`}>
                <p className="text-[11px] leading-relaxed opacity-70">Alinhe, distribua ou agrupe a seleção. Shift + clique altera a seleção.</p>
            </InspectorSection>
            <InspectorSection title="Alinhamento">
                <div className="grid grid-cols-3 gap-1.5">
                    {ALIGN_ACTIONS.map(({ direction, label, icon: Icon }) => (
                        <button key={direction} type="button" title={label} aria-label={label} onClick={() => alignSelected(direction)} className="flex items-center justify-center rounded-md border p-2 hover:border-blue-500" style={{ borderColor: 'var(--kadro-border)', backgroundColor: 'var(--kadro-elevated)' }}>
                            <Icon className="h-4 w-4" />
                        </button>
                    ))}
                </div>
            </InspectorSection>
            <InspectorSection title="Distribuição">
                <div className="grid grid-cols-2 gap-2">
                    <button type="button" disabled={count < 3} onClick={() => distributeSelected('horizontal')} className="rounded-md border px-2 py-2 text-[11px] hover:border-blue-500 disabled:opacity-40" style={{ borderColor: 'var(--kadro-border)' }}>Horizontal</button>
                    <button type="button" disabled={count < 3} onClick={() => distributeSelected('vertical')} className="rounded-md border px-2 py-2 text-[11px] hover:border-blue-500 disabled:opacity-40" style={{ borderColor: 'var(--kadro-border)' }}>Vertical</button>
                </div>
                {count < 3 && <p className="text-[10px] opacity-60">Selecione ao menos 3 elementos para distribuir.</p>}
            </InspectorSection>
            <InspectorSection title="Agrupamento">
                <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={groupSelected} className="flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-[11px] font-medium text-white" style={{ backgroundColor: 'var(--kadro-accent)' }}><Group className="h-3.5 w-3.5" /> Agrupar</button>
                    <button type="button" onClick={ungroupSelected} className="flex items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-[11px]" style={{ borderColor: 'var(--kadro-border)' }}><Ungroup className="h-3.5 w-3.5" /> Desagrupar</button>
                </div>
            </InspectorSection>
            <button type="button" onClick={deleteSelected} className="flex w-full items-center justify-center gap-1.5 rounded-md border border-red-500/40 px-2 py-2 text-[11px] text-red-600 hover:bg-red-500/10"><Trash2 className="h-3.5 w-3.5" /> Excluir seleção</button>
        </div>
    );
}
