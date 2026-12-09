import { useState } from 'react';
import { Check, MessageSquare, RotateCcw, Send } from 'lucide-react';
import type { DiagramNode } from '@kadro/core';
import { useEditorStore } from '@kadro/engine';
import { InspectorSection, inspectorInputStyle } from './InspectorControls';

export function CommentsPanel({ node }: { node: DiagramNode }) {
    const [text, setText] = useState('');
    const addComment = useEditorStore((state) => state.addNodeComment);
    const toggleResolved = useEditorStore((state) => state.toggleCommentResolved);
    const comments = node.comments ?? [];
    const submit = () => {
        if (!text.trim()) return;
        addComment(node.id, text);
        setText('');
    };

    return (
        <InspectorSection title={`Comentários (${comments.filter((comment) => !comment.resolved).length} abertos)`}>
            <div className="space-y-2">
                {comments.map((comment) => (
                    <article key={comment.id} className={`rounded-md border p-2 ${comment.resolved ? 'opacity-55' : ''}`} style={{ borderColor: 'var(--kadro-border)', backgroundColor: 'var(--kadro-elevated)' }}>
                        <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                                <p className={`whitespace-pre-wrap break-words text-[11px] ${comment.resolved ? 'line-through' : ''}`}>{comment.text}</p>
                                <p className="mt-1 text-[9px] opacity-60">{comment.author} · {new Date(comment.createdAt).toLocaleString('pt-BR')}</p>
                            </div>
                            <button type="button" title={comment.resolved ? 'Reabrir comentário' : 'Resolver comentário'} aria-label={comment.resolved ? 'Reabrir comentário' : 'Resolver comentário'} onClick={() => toggleResolved(node.id, comment.id)} className="shrink-0 rounded p-1 hover:bg-black/5 dark:hover:bg-white/10">
                                {comment.resolved ? <RotateCcw className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5 text-green-600" />}
                            </button>
                        </div>
                    </article>
                ))}
                {comments.length === 0 && <p className="flex items-center gap-1.5 text-[11px] opacity-60"><MessageSquare className="h-3.5 w-3.5" /> Nenhum comentário neste elemento.</p>}
            </div>
            <div className="flex items-end gap-1.5">
                <textarea aria-label="Novo comentário" rows={2} value={text} disabled={node.locked} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) submit(); }} placeholder="Adicionar comentário..." className="min-w-0 flex-1 resize-none rounded border p-2 text-[11px] outline-none focus:border-blue-500 disabled:opacity-50" style={inspectorInputStyle} />
                <button type="button" title="Adicionar comentário" aria-label="Adicionar comentário" disabled={node.locked || !text.trim()} onClick={submit} className="rounded p-2 text-white disabled:opacity-40" style={{ backgroundColor: 'var(--kadro-accent)' }}>
                    <Send className="h-3.5 w-3.5" />
                </button>
            </div>
        </InspectorSection>
    );
}
