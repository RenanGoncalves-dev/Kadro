import type { ButtonHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';

interface ToolbarButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    icon: LucideIcon;
    label: string;
    active?: boolean;
    compact?: boolean;
}

export function ToolbarButton({
    icon: Icon,
    label,
    active = false,
    compact = false,
    className = '',
    style,
    ...props
}: ToolbarButtonProps) {
    return (
        <button
            type="button"
            aria-label={label}
            aria-pressed={props.onClick && active !== undefined ? active : undefined}
            title={label}
            className={`flex shrink-0 items-center justify-center gap-1.5 rounded px-2 py-1.5 text-xs font-medium transition-colors hover:bg-black/5 disabled:opacity-35 dark:hover:bg-white/10 ${className}`}
            style={{
                backgroundColor: active ? 'var(--kadro-accent)' : 'transparent',
                color: active ? '#ffffff' : 'var(--kadro-text)',
                ...style,
            }}
            {...props}
        >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {!compact && <span className="hidden whitespace-nowrap 2xl:inline">{label}</span>}
        </button>
    );
}
