import type { Meta, StoryObj } from "@storybook/react-vite";
import { Markdown } from "./Markdown";

/**
 * Markdown with the suite's type and tokens. Lives in its own subpath, so `react-markdown` and
 * `remark-gfm` are optional peers: install them in the app that uses it.
 *
 * ```tsx
 * import { Markdown } from "@obel-arg/malbec-ui/markdown";
 *
 * <Markdown>{doc.body}</Markdown>
 * <Markdown size="sm" softBreaks>{message.body}</Markdown>
 * ```
 */
const meta = {
  title: "Components/Markdown",
  component: Markdown,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  argTypes: { size: { control: "inline-radio", options: ["md", "sm"] } },
} satisfies Meta<typeof Markdown>;

export default meta;
type Story = StoryObj<typeof meta>;

const DOC = `# Rider técnico

El show arranca a las **21:00**. Prueba de sonido a las 17.

## Pedidos del artista
- Dos monitores de piso
- [x] Backline confirmado
- [ ] Catering vegano

> La productora confirma accesos el jueves.

| Ítem | Cantidad |
| --- | --- |
| Micrófonos | 8 |
| DI | 4 |

Más info en [el portal](https://malbeclive.com). Código: \`ID-4821\`.`;

export const Document: Story = {
  args: { children: DOC },
  parameters: {
    docs: {
      source: {
        code: `import { Markdown } from "@obel-arg/malbec-ui/markdown";

<Markdown>{doc.body}</Markdown>`,
      },
    },
  },
};

export const Message: Story = {
  args: {
    size: "sm",
    softBreaks: true,
    children: "Hola, no puedo cargar la factura.\nMe aparece **error 500** al subir el PDF.\n\n# Paso a paso\n1. Entro a Costos\n2. Subo el archivo",
  },
  parameters: {
    docs: {
      source: {
        code: `import { Markdown } from "@obel-arg/malbec-ui/markdown";

<Markdown size="sm" softBreaks>{message.body}</Markdown>`,
      },
    },
  },
};
