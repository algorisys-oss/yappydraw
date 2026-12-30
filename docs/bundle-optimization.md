# Bundle Optimization & Performance

This document outlines the strategies used to keep the Yappy bundle small and the application performant.

## Problem: Large Bundle Warnings
As the application grew to include heavy libraries for PDF generation (`jspdf`), PowerPoint exporting (`pptxgenjs`), and complex UI rendering (`roughjs`, `lucide-solid`), the initial JavaScript bundle exceeded the recommended 500kB size. This led to slower "Time to Interactive" (TTI) for users on slower connections.

## Strategies Implemented

### 1. Dynamic Imports (Lazy Loading)
- **Dialogs and closable panels** use `loadOnOpen` / `loadOnCall` (`frontend/src/components/load-on-open.tsx`): the code is
  downloaded the first time one opens. Do not use `lazy()` for these. It downloads as soon as the component is rendered,
  open or not, and it suspends the `<Suspense>` around the whole editor.
- Open a dialog through `components/on-demand-dialogs.ts`. One static import of the dialog's own file puts it back into start-up.
- Exceptions: Find & Replace and the command palette (people type into them at once), and the save, unsaved-changes and choice prompts.
- **Export Engine**: The `ExportDialog`, which imports `jspdf` and `html2canvas`, is entirely isolated. Users who only draw and never export will never download these libraries.
- **Presentation Mode**: The `PresentationControls` and slide-related toolbars are only loaded if the user is working on a presentation or enters presentation mode.

### 2. Manual Vendor Chunking
We explicitly configure Vite/Rollup to group third-party libraries into logical clusters. This improves cache stability.

```typescript
// vite.config.ts
manualChunks: {
  'vendor-rendering': ['roughjs'],
  'solid-framework': ['solid-js']
}
```

`lucide-solid` and `jspdf` are left out on purpose; the comments in `vite.config.ts` say why.

### 3. Progressive Reveal
The application prioritizes the **Canvas** and **Main Toolbar**. These are the only components included in the initial critical path. Everything else is fetched in the background or upon interaction.

## Verification
- `npx playwright test tests/bundle-lazy-load.spec.ts` (after a build): the files named in `index.html` stay under 900 kB gzip.
- `npx playwright test tests/load-on-open.spec.ts`: no dialog or panel is requested at start-up.

v0.8.349 downloaded 1,078 kB (gzip) in 73 files on a first visit. With on-demand dialogs it is 916 kB in 24.
