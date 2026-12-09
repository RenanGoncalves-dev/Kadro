import { AlertTriangle, CheckCircle2, LocateFixed } from 'lucide-react';
import type { DiagramPage, EntityId, GridMode } from '@kadro/core';
import { validateBpmnPage, validateDatabasePage } from '@kadro/diagrams';
import { useEditorStore } from '@kadro/engine';
import { InspectorField, InspectorSection } from './InspectorControls';

export function PageInspector({ page, onFocusNode }: { page: DiagramPage; onFocusNode: (nodeId: EntityId) => void }) {
    const updateGrid = useEditorStore((state) => state.updateGridSettings);
    const issues = [...validateBpmnPage(page), ...validateDatabasePage(page)];

    return (
        <div className="space-y-4">
            <InspectorSection title="Configurações da página">
                <InspectorField label="Estilo da grade">
                    <div className="grid grid-cols-3 gap-1">
                        {([['dots', 'Pontos'], ['lines', 'Linhas'], ['none', 'Nenhuma']] as Array<[GridMode, string]>).map(([mode, label]) => (
                            <button key={mode} type="button" aria-pressed={page.grid.mode === mode} onClick={() => updateGrid({ mode })} className="rounded border px-1 py-1.5 text-[11px] font-medium" style={{ borderColor: page.grid.mode === mode ? 'var(--kadro-accent)' : 'var(--kadro-border)', backgroundColor: page.grid.mode === mode ? 'var(--kadro-elevated)' : 'transparent' }}>{label}</button>
                        ))}
                    </div>
                </InspectorField>
                <InspectorField label={`Tamanho da grade (${page.grid.size}px)`}>
                    <input aria-label="Tamanho da grade" type="range" min={10} max={60} step={5} value={page.grid.size} onChange={(event) => updateGrid({ size: Number(event.target.value) })} className="w-full" />
                </InspectorField>
                <label className="flex items-center justify-between py-1 text-xs"><span>Alinhar à grade (Snap)</span><input type="checkbox" checked={page.grid.snapToGrid} onChange={(event) => updateGrid({ snapToGrid: event.target.checked })} /></label>
            </InspectorSection>

            <InspectorSection title={`Validação (${issues.length})`}>
                {issues.length === 0 ? (
                    <p className="flex items-start gap-2 rounded-md bg-green-500/10 p-2.5 text-[11px] text-green-700 dark:text-green-300"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Nenhum problema estrutural encontrado nas regras BPMN e de banco de dados.</p>
                ) : (
                    <ul className="space-y-2">
                        {issues.map((issue, index) => (
                            <li key={`${issue.code}-${issue.nodeId ?? index}`} className={`rounded-md p-2.5 text-[11px] ${issue.severity === 'error' ? 'bg-red-500/10 text-red-700 dark:text-red-300' : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'}`}>
                                <div className="flex items-start gap-1.5">
                                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                                    <div className="min-w-0 flex-1">
                                        <span className="mb-1 block font-mono text-[9px] font-semibold">{issue.code}</span>
                                        <p className="leading-relaxed">{issue.message}</p>
                                        {issue.nodeId && <button type="button" onClick={() => onFocusNode(issue.nodeId!)} className="mt-2 flex items-center gap-1 rounded border border-current px-1.5 py-1 text-[10px] font-medium"><LocateFixed className="h-3 w-3" /> Localizar elemento</button>}
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
                <p className="text-[10px] leading-relaxed opacity-60">A validação é progressiva e complementar às regras formais de cada notação.</p>
            </InspectorSection>
        </div>
    );
}
