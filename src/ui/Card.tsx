import type { ComponentChildren } from 'preact'

export interface CardProps {
    children: ComponentChildren
    title?: string
    class?: string
}

export function Card({ children, title, class: extra = '' }: CardProps) {
    return (
        <section class={`bg-surface border border-border rounded-lg shadow-card p-4 ${extra}`}>
            {title && <h2 class="text-sm font-semibold mb-3">{title}</h2>}
            {children}
        </section>
    )
}
