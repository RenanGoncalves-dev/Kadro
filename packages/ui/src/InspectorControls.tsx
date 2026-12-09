import type { CSSProperties, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';

export const inspectorInputStyle: CSSProperties = {
    backgroundColor: 'var(--kadro-elevated)',
    borderColor: 'var(--kadro-border)',
    color: 'var(--kadro-text)',
};

export function InspectorSection({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="space-y-2 border-t pt-3 first:border-t-0 first:pt-0" style={{ borderColor: 'var(--kadro-border)' }}>
            <h2 className="text-[11px] font-semibold uppercase tracking-wider opacity-70">{title}</h2>
            {children}
        </section>
    );
}

export function InspectorField({ label, children }: { label: string; children: ReactNode }) {
    return (
        <label className="block min-w-0 space-y-1">
            <span className="block text-[11px] opacity-70">{label}</span>
            {children}
        </label>
    );
}

export function InspectorInput(props: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            {...props}
            className={`w-full min-w-0 rounded border px-2 py-1.5 text-xs outline-none focus:border-blue-500 disabled:opacity-50 ${props.className ?? ''}`}
            style={{ ...inspectorInputStyle, ...props.style }}
        />
    );
}

export function InspectorSelect(props: SelectHTMLAttributes<HTMLSelectElement>) {
    return (
        <select
            {...props}
            className={`w-full min-w-0 rounded border px-2 py-1.5 text-xs outline-none focus:border-blue-500 disabled:opacity-50 ${props.className ?? ''}`}
            style={{ ...inspectorInputStyle, ...props.style }}
        />
    );
}
