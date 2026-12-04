import type * as React from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "../utils/cn";
import { remarkSoftBreaks } from "./remark-soft-breaks";

export type MarkdownSize = "md" | "sm";

export interface MarkdownProps {
  /** Raw markdown source. */
  children: string;
  /**
   * `md` (default): a document, with the heading ramp (Live's project docs).
   * `sm`: a message (support, an assistant answer): 13px and every heading at body size.
   */
  size?: MarkdownSize;
  /** Keep single line breaks, as in a chat. Standard markdown joins them into one line. */
  softBreaks?: boolean;
  className?: string;
}

/**
 * Markdown with the suite's own type and tokens, no `prose` plugin. Ported from Malbec Live
 * (project docs, MLIVE-411) with the message variant of Malbec Platform (support, MPLAT-44).
 *
 * Safe by default: raw HTML in the text shows as text (no `rehype-raw`), `react-markdown` empties
 * dangerous URLs (`javascript:`), links open in a new tab without the opener, and an embedded image
 * is offered as a link, since loading it from a third-party host would leak the viewer's IP.
 */
export function Markdown({ children, size = "md", softBreaks = false, className }: MarkdownProps) {
  return (
    <div
      data-slot="markdown"
      data-size={size}
      className={cn(
        "ui:malbec-font-sans ui:min-w-0 ui:break-words ui:text-foreground",
        size === "sm" ? "ui:text-[13px] ui:leading-5" : "ui:text-sm ui:leading-relaxed",
        className,
      )}
    >
      <ReactMarkdown
        components={size === "sm" ? SM : MD}
        remarkPlugins={softBreaks ? [remarkGfm, remarkSoftBreaks] : [remarkGfm]}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

function Link({ href, children }: { href?: string; children?: React.ReactNode }) {
  if (!href) return <span>{children}</span>;
  return (
    <a
      className="ui:text-primary ui:underline ui:underline-offset-2 ui:hover:opacity-80"
      href={href}
      rel="noopener noreferrer"
      target="_blank"
    >
      {children}
    </a>
  );
}

const BORDER = "ui:border-background-300";

const SHARED: Components = {
  a: ({ children, href }) => <Link href={href}>{children}</Link>,
  img: ({ alt, src }) => (
    <Link href={typeof src === "string" ? src : undefined}>{alt || (typeof src === "string" ? src : null)}</Link>
  ),
  strong: ({ children }) => <strong className="ui:font-semibold">{children}</strong>,
  em: ({ children }) => <em className="ui:italic">{children}</em>,
  li: ({ children }) => <li className="ui:marker:text-malbec-icon">{children}</li>,
  code: ({ children }) => (
    <code className="ui:rounded ui:bg-background-200 ui:px-1 ui:py-0.5 ui:font-mono ui:text-[0.85em]">{children}</code>
  ),
  pre: ({ children }) => (
    <pre className="ui:my-3 ui:max-w-full ui:overflow-x-auto ui:rounded-md ui:bg-background-200 ui:p-3 ui:font-mono ui:text-xs ui:leading-relaxed ui:[&_code]:bg-transparent ui:[&_code]:p-0">
      {children}
    </pre>
  ),
  blockquote: ({ children }) => (
    <blockquote className={cn("ui:my-3 ui:border-l-2 ui:pl-3 ui:text-malbec-icon ui:italic", BORDER)}>
      {children}
    </blockquote>
  ),
  hr: () => <hr className={cn("ui:my-4 ui:border-0 ui:border-t", BORDER)} />,
  table: ({ children }) => (
    <div className="ui:my-3 ui:max-w-full ui:overflow-x-auto">
      <table className={cn("ui:w-full ui:border-collapse ui:border", BORDER)}>{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="ui:bg-background-200">{children}</thead>,
  th: ({ children }) => (
    <th className={cn("ui:border ui:px-3 ui:py-2 ui:text-left ui:text-xs ui:font-semibold", BORDER)}>{children}</th>
  ),
  td: ({ children }) => <td className={cn("ui:border ui:px-3 ui:py-2 ui:align-top", BORDER)}>{children}</td>,
  input: ({ type, checked }) =>
    type === "checkbox" ? (
      <input
        readOnly
        type="checkbox"
        checked={checked}
        className="ui:mr-2 ui:size-3.5 ui:cursor-default ui:align-middle ui:accent-malbec-icon"
      />
    ) : null,
};

const MD: Components = {
  ...SHARED,
  h1: ({ children }) => (
    <h1 className="ui:mt-5 ui:mb-3 ui:text-xl ui:leading-tight ui:font-semibold ui:first:mt-0">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="ui:mt-5 ui:mb-2 ui:text-lg ui:leading-tight ui:font-semibold ui:first:mt-0">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="ui:mt-4 ui:mb-2 ui:text-base ui:leading-snug ui:font-semibold ui:first:mt-0">{children}</h3>
  ),
  h4: ({ children }) => (
    <h4 className="ui:mt-3 ui:mb-1 ui:text-sm ui:leading-snug ui:font-semibold ui:first:mt-0">{children}</h4>
  ),
  p: ({ children }) => <p className="ui:my-2 ui:first:mt-0 ui:last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="ui:my-2 ui:list-disc ui:space-y-1 ui:pl-5">{children}</ul>,
  ol: ({ children }) => <ol className="ui:my-2 ui:list-decimal ui:space-y-1 ui:pl-5">{children}</ol>,
};

const SM_HEADING = "ui:mt-2 ui:text-[13px] ui:leading-5 ui:font-semibold ui:first:mt-0";
const SM: Components = {
  ...SHARED,
  h1: ({ children }) => <h3 className={SM_HEADING}>{children}</h3>,
  h2: ({ children }) => <h3 className={SM_HEADING}>{children}</h3>,
  h3: ({ children }) => <h3 className={SM_HEADING}>{children}</h3>,
  h4: ({ children }) => <h4 className={SM_HEADING}>{children}</h4>,
  h5: ({ children }) => <h4 className={SM_HEADING}>{children}</h4>,
  h6: ({ children }) => <h4 className={SM_HEADING}>{children}</h4>,
  p: ({ children }) => <p className="ui:mt-2 ui:first:mt-0">{children}</p>,
  ul: ({ children }) => <ul className="ui:mt-2 ui:list-disc ui:space-y-0.5 ui:pl-5 ui:first:mt-0">{children}</ul>,
  ol: ({ children }) => <ol className="ui:mt-2 ui:list-decimal ui:space-y-0.5 ui:pl-5 ui:first:mt-0">{children}</ol>,
};
