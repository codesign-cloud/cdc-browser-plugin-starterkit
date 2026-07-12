import type { ComponentChildren } from 'preact'

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'danger'

export interface BadgeProps {
    children: ComponentChildren
    tone?: BadgeTone
}

const TONE_CLASSES: Record<BadgeTone, string> = {
    neutral: 'bg-surface-2 text-muted',
    accent: 'bg-accent text-accent-fg',
    success: 'bg-success text-bg',
    danger: 'bg-danger text-danger-fg'
}

export function Badge({ children, tone = 'neutral' }: BadgeProps) {
    return (
        <span class={`inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full ${TONE_CLASSES[tone]}`}>
            {children}
        </span>
    )
}
