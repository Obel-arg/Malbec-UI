type MdNode = { type: string; value?: string; children?: MdNode[] };

/**
 * A single line break is a break, as in a chat. Standard markdown collapses it into a space, so a
 * message typed on three lines read as one. Code (`code`, `inlineCode`) has no `text` nodes and is
 * left alone. Ported from Malbec Platform (MPLAT-44).
 */
export function remarkSoftBreaks() {
  return (tree: MdNode) => splitSoftBreaks(tree);
}

function splitSoftBreaks(node: MdNode): void {
  if (!node.children) return;
  node.children = node.children.flatMap((child) => {
    if (child.type !== "text" || !child.value?.includes("\n")) {
      splitSoftBreaks(child);
      return [child];
    }
    return child.value
      .split(/\r?\n/)
      .flatMap((part, index) => [
        ...(index > 0 ? [{ type: "break" }] : []),
        ...(part ? [{ type: "text", value: part }] : []),
      ]);
  });
}
