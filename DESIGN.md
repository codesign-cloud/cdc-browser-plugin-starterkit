# Design System

Small, token based and theme aware. Everything visual derives from CSS custom properties in `src/ui/tokens.css`; Tailwind exposes them as semantic utilities; components consume only those utilities. Changing the brand means editing one file.

```text
tokens.css  -->  tailwind.config.js  -->  components (src/ui/)  -->  pages
(values)         (semantic names)        (bg-surface, text-muted)
```

## Tokens

| Token | Utility | Purpose |
| --- | --- | --- |
| `--color-bg` | `bg-bg` | Page background |
| `--color-surface` | `bg-surface` | Cards, elevated blocks |
| `--color-surface-2` | `bg-surface-2` | Secondary buttons, wells |
| `--color-border` | `border-border` | Hairlines |
| `--color-text` | `text-text` | Primary text |
| `--color-muted` | `text-muted` | Secondary text |
| `--color-accent` / `-hover` / `-fg` | `bg-accent`, ... | Brand actions |
| `--color-danger` / `-fg` | `bg-danger`, ... | Destructive actions |
| `--color-success` | `bg-success` | Positive states |
| `--radius-sm/md/lg` | `rounded-sm/md/lg` | Corner radii |
| `--font-sans` / `--font-mono` | `font-sans/mono` | Type stacks |
| `--shadow-card` | `shadow-card` | Card elevation |

Light and dark are both defined in `tokens.css` and switch automatically with `prefers-color-scheme`; components never use `dark:` variants.

Note: because the Tailwind colors resolve to `var(...)` values, opacity modifiers like `bg-accent/50` do not apply. Add a dedicated token instead.

## Components

All in `src/ui/`, exported from `src/ui/index.ts`.

```tsx
<Button onClick={fn} variant="primary|secondary|ghost|danger" size="sm|md" disabled>
    Label
</Button>

<Card title="Optional heading">children</Card>

<Switch checked={bool} onChange={fn} label="Name" description="Optional help text" />
// renders role="switch" with aria-checked

<Badge tone="neutral|accent|success|danger">v2.0.0</Badge>

<TextField label="Name" value={v} onInput={fn} placeholder="..." />
// label linked to input via generated id
```

## Conventions

- Components take a `class` prop for layout adjustments (margins, widths), never for recoloring.
- Focus states use `focus-visible` with the accent outline; keep that on any new interactive component.
- Numbers that update (counters, stats) use `tabular-nums` to avoid layout jitter.
- Extend the system by adding a token first, then a utility mapping, then the component.

## Adding a brand color, in pseudocode

```text
1. tokens.css      --color-warning: #d97706;  (+ dark value)
2. tailwind.config warning: "var(--color-warning)"
3. component       <Badge tone="warning"> after adding it to TONE_CLASSES
4. tests/ui.test.tsx  assert the new tone renders its class
```
