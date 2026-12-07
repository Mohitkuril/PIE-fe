# @pie/ui

Shared look and feel: buttons, inputs, dialogs, tables, toasts, theme toggle and the PIE logo
(shadcn/ui on Radix). Import from `@pie/ui`, and the styles once with `@pie/ui/styles.css`.

- `src/components/`: one file per component.
- `src/components/charts/`: score charts and badges shared by the PIE screens, imported as
  `@pie/ui/charts/<Name>` (default export).
- `src/hooks/`: `use-mobile`, `use-toast`.
- `src/lib/utils.ts`: `cn()` to join class names.
