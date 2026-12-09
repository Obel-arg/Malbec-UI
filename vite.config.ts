import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import dts from 'vite-plugin-dts'
import path, { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import preserveDirectives from 'rollup-plugin-preserve-directives'

const root = import.meta.dirname

/** Externalize npm packages so preserveModules does not emit pnpm's node_modules tree into dist. */
function isExternalDependency(id: string): boolean {
  if (id.startsWith('\0')) return false
  if (path.isAbsolute(id)) {
    const n = id.replace(/\\/g, '/')
    return n.includes('/node_modules/')
  }
  if (id.startsWith('.')) return false
  return true
}


// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    dts({
      include: ['lib'],
      // Storybook `meta` uses `satisfies Meta<typeof Component>` / props that reference
      // unexported or dependency-internal types, which causes TS4023 in emitted .d.ts.
      exclude: ['**/*.stories.tsx', '**/*.test.ts', '**/*.test.tsx', 'node_modules/**'],
      // rollupTypes bundles .d.ts via API Extractor; it was emitting `export {}` only
      // and broke consumer imports like `import { Button } from '…'`.
      rollupTypes: false,
      tsconfigPath: './tsconfig.app.json',
    }),
  ],
  resolve: {
    tsconfigPaths: true,
  },
  build: {
    lib: {
      entry: {
        'malbec-ui': resolve(root, 'lib/main.ts'),
        icons: resolve(root, 'lib/icons/index.ts'),
        // Public subpaths must be entries: with preserveModules, a barrel that is only
        // imported by another entry keeps its side-effect imports but loses its re-exports.
        'theme/index': resolve(root, 'lib/theme/index.ts'),
        'theme/presets': resolve(root, 'lib/theme/presets.ts'),
        form: resolve(root, 'lib/form.ts'),
        markdown: resolve(root, 'lib/markdown.ts'),
        charts: resolve(root, 'lib/charts.ts'),
      },
      name: 'malbec-ui',
      formats: ['es', 'cjs'],
      fileName: (format, entryName) => `${entryName}.${format === 'es' ? 'js' : 'cjs'}`,
    },
    emptyOutDir: true,
    rolldownOptions: {
      // vite-plugin-dts runs for several seconds; Rolldown flags high plugin time vs.
      // the native link stage. Not actionable without replacing dts (see
      // https://rolldown.rs/options/checks#plugintimings).
      checks: { pluginTimings: false },
      external: isExternalDependency,
      // Keep `"use client"` / `"use server"` directives on the modules that declare
      // them so Next/Turbopack treats those files as client boundaries.
      plugins: [preserveDirectives()],
      output: {
        preserveModules: true,
        preserveModulesRoot: resolve(root, 'lib'),
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react/jsx-runtime': 'react/jsx-runtime',
          'lucide-react': 'LucideReact',
        },
      },
    },
  }
})
