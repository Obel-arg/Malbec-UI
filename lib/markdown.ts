/**
 * Markdown. A separate subpath so `react-markdown` and `remark-gfm` stay optional peers: apps that
 * never import `malbec-ui/markdown` don't need them installed.
 */
export { Markdown } from "./Markdown/Markdown";
export type { MarkdownProps, MarkdownSize } from "./Markdown/Markdown";
