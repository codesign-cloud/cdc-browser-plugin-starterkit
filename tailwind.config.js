/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./popup.html",
        "./options.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            // Semantic colors resolve to the design tokens in
            // src/ui/tokens.css, so light/dark theming needs no dark:
            // variants in markup. Note: Tailwind opacity modifiers
            // (e.g. bg-surface/50) do not apply to these values.
            colors: {
                bg: "var(--color-bg)",
                surface: "var(--color-surface)",
                "surface-2": "var(--color-surface-2)",
                border: "var(--color-border)",
                text: "var(--color-text)",
                muted: "var(--color-muted)",
                accent: "var(--color-accent)",
                "accent-hover": "var(--color-accent-hover)",
                "accent-fg": "var(--color-accent-fg)",
                danger: "var(--color-danger)",
                "danger-fg": "var(--color-danger-fg)",
                success: "var(--color-success)",
            },
            borderRadius: {
                sm: "var(--radius-sm)",
                md: "var(--radius-md)",
                lg: "var(--radius-lg)",
            },
            fontFamily: {
                sans: "var(--font-sans)",
                mono: "var(--font-mono)",
            },
            boxShadow: {
                card: "var(--shadow-card)",
            },
        },
    },
    plugins: [],
}
