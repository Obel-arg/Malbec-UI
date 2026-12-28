"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Check, X } from "lucide-react";
import { Button } from "../Button/Button";
import { Checkbox } from "../Checkbox/Checkbox";
import { FLOATING_SURFACE_SHADOW } from "../Dialog/dialog-variants";
import { useMalbecLabels } from "../i18n/MalbecLabelsProvider";
import { Label } from "../Label/Label";
import { Spinner } from "../Spinner/Spinner";
import { cn } from "../utils/cn";
import { LOCKUP_LINKED_MS, LOCKUP_TICK_MS, ProductLockup, ShareDotField } from "./ProductLockup";
import { productVars, type MalbecProduct } from "./products";

/** Time between revealing one step and the next once the answer is in. */
export const SHARE_STEP_REVEAL_MS = 550;
/** From the link being made to the card starting to leave: the linking plus 1s of air. */
export const SHARE_LINKED_HOLD_MS = LOCKUP_LINKED_MS + 1000;

export type ShareStepStatus = "ok" | "failed" | "skipped";

export interface ShareDialogStep {
  key: string;
  label: React.ReactNode;
  /** `skipped` counts as fine: a step that didn't apply to this flow, not a failure. */
  status: ShareStepStatus;
  /** Shown under a failed step. */
  message?: React.ReactNode;
}

export interface ShareDialogPhase {
  key: string;
  /** Leave it out with a single phase: there is nothing to tell apart. */
  heading?: React.ReactNode;
  steps: readonly ShareDialogStep[];
}

export interface ShareDialogBullet {
  /** An icon from `@obel-arg/malbec-ui/icons`; the dialog sizes and colours it. */
  icon: React.ReactNode;
  text: React.ReactNode;
}

export interface ShareDialogProps {
  open: boolean;
  /** Called with `false` by the done button, Escape and the automatic close. Clicking outside doesn't close. */
  onOpenChange: (open: boolean) => void;
  from: MalbecProduct;
  to: MalbecProduct;
  title: React.ReactNode;
  /** One line naming what is shared and with whom. Wrap the destination in `ShareDialog.Highlight`. */
  subtitle: React.ReactNode;
  /** `offer` asks; `progress` shows the steps while and after sharing. */
  stage: "offer" | "progress";

  /** Offer: what sharing means, one line each. */
  bullets?: readonly ShareDialogBullet[];
  /** Offer: what the destination asks for before sharing (an invite, a select…). */
  children?: React.ReactNode;
  /** Offer: the "I reviewed the data" checkbox that enables sharing. @default true */
  review?: boolean;
  /** Offer: `false` while `children` is missing something. @default true */
  ready?: boolean;
  /** Offer: the share request is in flight (buttons disabled, spinner on the main one). */
  pending?: boolean;
  onShare: () => void;
  /** Offer: "Not now", and Escape. Without it, both just close. */
  onLater?: () => void;

  /** Progress: the steps of the share, in phases revealed one after the other. */
  phases?: readonly ShareDialogPhase[];
  /** Progress: the answer arrived. Until then every step shows as pending; then they reveal one by one. */
  resolved?: boolean;
  /** Progress: whether the share went through. Without it, it did when no step failed. */
  succeeded?: boolean;
  /** Progress: a secondary button to try again once the steps are revealed and something failed. */
  onRetry?: () => void;
  /** Progress: when it went through, collapse to the hero, link the lockup and close on its own. */
  autoClose?: boolean;
  /** Progress: the instant the tick appears in the lockup. Change what's behind the card then, not before. */
  onLinked?: () => void;

  shareLabel?: React.ReactNode;
  laterLabel?: React.ReactNode;
  reviewLabel?: React.ReactNode;
  doneLabel?: React.ReactNode;
  retryLabel?: React.ReactNode;
  className?: string;
}

/**
 * Reveals the steps one by one, only once the answer arrived. `total` is the fixed number of steps,
 * so the reveal doesn't stop short when the backend sends a shorter list. Starts over when `resolved`
 * goes back to `false` (a retry).
 */
function useStepReveal(total: number, resolved: boolean) {
  const [revealed, setRevealed] = React.useState(0);
  // Reset while rendering when the answer is withdrawn (React's pattern for state derived from props).
  const [wasResolved, setWasResolved] = React.useState(resolved);
  if (resolved !== wasResolved) {
    setWasResolved(resolved);
    if (!resolved) setRevealed(0);
  }

  React.useEffect(() => {
    if (!resolved || revealed >= total) return;
    const id = setTimeout(() => setRevealed((r) => r + 1), SHARE_STEP_REVEAL_MS);
    return () => clearTimeout(id);
  }, [resolved, revealed, total]);

  return { revealed, done: resolved && revealed >= total };
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}

/** Calls `fn` once, `delay` ms after `when` turns true. The callback is read by ref: it changes every render. */
function useAfter(when: boolean, delay: () => number, fn: (() => void) | undefined) {
  const fnRef = React.useRef(fn);
  React.useEffect(() => {
    fnRef.current = fn;
  });
  React.useEffect(() => {
    if (!when) return;
    const id = setTimeout(() => fnRef.current?.(), delay());
    return () => clearTimeout(id);
    // `delay` is read once per activation on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [when]);
}

/**
 * The share between products (ported from Malbec Live, approved by Isa): the offer, the steps
 * revealed one by one and, when everything went through, the lockup linking and the card closing on
 * its own. One piece so every app shows the same moment the same way.
 *
 * It floats without a veil and doesn't close on an outside click: the rest of the page stays usable
 * around it, so dismissing is explicit. It can't be closed halfway through the steps either: they
 * are the only explanation of what failed.
 *
 * What to share, with whom, permissions and analytics stay in the app; every text comes in by props
 * (the buttons default to `MalbecLabels`).
 */
function ShareDialogRoot(props: ShareDialogProps) {
  return (
    <DialogPrimitive.Root modal={false} open={props.open} onOpenChange={props.onOpenChange}>
      <DialogPrimitive.Portal>
        <ShareDialogCard {...props} />
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
ShareDialogRoot.displayName = "ShareDialog";

/** Mounted with each opening, so the review checkbox and the reveal start over every time. */
function ShareDialogCard({
  onOpenChange,
  from,
  to,
  title,
  subtitle,
  stage,
  bullets = [],
  children,
  review = true,
  ready = true,
  pending = false,
  onShare,
  onLater,
  phases = [],
  resolved = false,
  succeeded,
  onRetry,
  autoClose = false,
  onLinked,
  shareLabel,
  laterLabel,
  reviewLabel,
  doneLabel,
  retryLabel,
  className,
}: ShareDialogProps) {
  const labels = useMalbecLabels();
  const reviewId = React.useId();
  const [reviewed, setReviewed] = React.useState(false);

  const total = phases.reduce((sum, phase) => sum + phase.steps.length, 0);
  const progress = stage === "progress";
  const { revealed, done } = useStepReveal(total, progress && resolved);
  const failed = phases.some((phase) => phase.steps.some((step) => step.status === "failed"));
  const linked = progress && done && (succeeded ?? !failed);
  const collapsed = linked && autoClose;

  useAfter(linked, () => (prefersReducedMotion() ? 0 : LOCKUP_TICK_MS), onLinked);
  useAfter(collapsed, () => SHARE_LINKED_HOLD_MS, () => onOpenChange(false));

  const locked = progress ? !done : pending;
  const later = onLater ?? (() => onOpenChange(false));

  // Where each phase starts in the count of revealed steps, which runs across all of them.
  const phaseOffsets = phases.map((_, i) =>
    phases.slice(0, i).reduce((sum, phase) => sum + phase.steps.length, 0),
  );

  return (
    <DialogPrimitive.Content
      data-slot="share-dialog"
      className={cn(
        "ui:malbec-font-sans ui:fixed ui:inset-0 ui:z-(--ui-z-overlay) ui:m-auto ui:h-fit",
        "ui:w-[min(calc(100vw-2rem),420px)] ui:overflow-hidden ui:rounded-2xl",
        "ui:border-2 ui:border-background-300 ui:bg-background-200 ui:outline-none",
        FLOATING_SURFACE_SHADOW,
        className,
      )}
      style={productVars(from, to)}
      onInteractOutside={(event) => event.preventDefault()}
      onEscapeKeyDown={(event) => {
        event.preventDefault();
        if (locked) return;
        if (progress) onOpenChange(false);
        else later();
      }}
    >
      <ShareDialogContext.Provider value={to}>
        <div className="ui:relative ui:px-6 ui:pt-9">
          <ShareDotField />
          <div className="ui:relative ui:flex ui:flex-col ui:items-center">
            {/* The air goes in margin, not padding: the lockup declares its height. */}
            <span className="ui:mb-9 ui:inline-flex">
              <ProductLockup from={from} to={to} size={92} state={linked ? "linked" : "idle"} />
            </span>
            <ShareCollapse collapsed={collapsed}>
              <DialogPrimitive.Title className="ui:block ui:text-center ui:text-[14px] ui:font-semibold ui:leading-snug ui:text-malbec-ink">
                {title}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="ui:mt-1 ui:block ui:pb-px ui:text-center ui:text-[12px] ui:leading-relaxed ui:text-malbec-icon">
                {subtitle}
              </DialogPrimitive.Description>
            </ShareCollapse>
          </div>
        </div>

        {progress ? (
          <ShareCollapse collapsed={collapsed}>
            <div className="ui:flex ui:flex-col ui:gap-6 ui:p-6">
              {phases.map((phase, i) => (
                <div key={phase.key} className="ui:flex ui:flex-col ui:gap-1">
                  {phase.heading && (
                    <span className="ui:text-[12px] ui:font-medium ui:text-malbec-icon">{phase.heading}</span>
                  )}
                  <ShareSteps
                    steps={phase.steps}
                    revealed={resolved ? Math.min(Math.max(0, revealed - phaseOffsets[i]!), phase.steps.length) : -1}
                  />
                </div>
              ))}
              <div className="ui:flex ui:justify-end ui:gap-2">
                {onRetry && done && !linked && (
                  <Button variant="outline" onClick={onRetry}>
                    <Button.Text>{retryLabel ?? labels.shareRetry}</Button.Text>
                  </Button>
                )}
                <Button disabled={!done} variant="primary" onClick={() => onOpenChange(false)}>
                  <Button.Text>{doneLabel ?? (done && !linked ? labels.close : labels.shareDone)}</Button.Text>
                </Button>
              </div>
            </div>
          </ShareCollapse>
        ) : (
          <div className="ui:flex ui:flex-col ui:gap-6 ui:p-6">
            {bullets.length > 0 && (
              <ul className="ui:flex ui:flex-col ui:gap-1.5">
                {bullets.map((bullet, i) => (
                  <li
                    key={i}
                    className="ui:flex ui:items-start ui:gap-2 ui:text-[12.5px] ui:leading-snug ui:text-malbec-icon"
                  >
                    <span aria-hidden className="ui:mt-px ui:inline-flex ui:size-3.5 ui:shrink-0 ui:[&>svg]:size-full">
                      {bullet.icon}
                    </span>
                    <span>{bullet.text}</span>
                  </li>
                ))}
              </ul>
            )}
            {children}
            {review && (
              <div className="ui:flex ui:items-center ui:gap-2">
                <Checkbox
                  id={reviewId}
                  checked={reviewed}
                  disabled={pending}
                  onCheckedChange={(next) => setReviewed(next === true)}
                />
                <Label htmlFor={reviewId} className="ui:text-[12.5px] ui:font-normal ui:text-malbec-ink">
                  {reviewLabel ?? labels.shareReview}
                </Label>
              </div>
            )}
            <div className="ui:flex ui:justify-end ui:gap-2">
              <Button disabled={pending} variant="outline" onClick={later}>
                <Button.Text>{laterLabel ?? labels.shareLater}</Button.Text>
              </Button>
              <Button
                disabled={pending || !ready || (review && !reviewed)}
                loading={pending}
                variant="primary"
                onClick={onShare}
              >
                <Button.Text>{shareLabel ?? labels.shareConfirm}</Button.Text>
              </Button>
            </div>
          </div>
        )}
      </ShareDialogContext.Provider>
    </DialogPrimitive.Content>
  );
}

const ShareDialogContext = React.createContext<MalbecProduct | null>(null);

function ShareCollapse({ collapsed, children }: { collapsed: boolean; children: React.ReactNode }) {
  return (
    <div data-slot="share-collapse" data-collapsed={collapsed ? "" : undefined}>
      <div>{children}</div>
    </div>
  );
}

type StepState = ShareStepStatus | "running" | "pending";

/**
 * The steps chained by a timeline: they describe an ordered process. Each mark sits in a ring of the
 * same diameter, filled or empty, so the column doesn't move as steps resolve. `revealed` -1 shows
 * everything pending (the answer isn't in yet).
 */
function ShareSteps({ steps, revealed }: { steps: readonly ShareDialogStep[]; revealed: number }) {
  return (
    <ol className="ui:flex ui:flex-col ui:py-1">
      {steps.map((step, i) => {
        const state: StepState =
          revealed < 0 ? "pending" : i < revealed ? step.status : i === revealed ? "running" : "pending";
        const last = i === steps.length - 1;
        return (
          <li
            key={step.key}
            data-slot="share-step"
            data-state={state}
            className="ui:relative ui:flex ui:items-start ui:gap-3 ui:py-1.5"
          >
            {!last && (
              <span
                aria-hidden
                className="ui:absolute ui:-bottom-[3px] ui:left-[7.5px] ui:top-[23px] ui:w-px ui:bg-background-300"
              />
            )}
            <StepMark state={state} />
            <div className="ui:flex ui:flex-col ui:gap-0.5">
              <span
                className={cn(
                  "ui:text-[13px]",
                  state === "pending" ? "ui:text-malbec-muted-text" : "ui:text-malbec-ink",
                  state === "failed" && "ui:text-malbec-status-down",
                )}
              >
                {step.label}
              </span>
              {state === "failed" && step.message && (
                <span className="ui:text-[12px] ui:text-malbec-status-down">{step.message}</span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function StepMark({ state }: { state: StepState }) {
  const ring =
    "ui:relative ui:z-10 ui:mt-0.5 ui:grid ui:size-4 ui:shrink-0 ui:place-items-center ui:rounded-full ui:border ui:border-background-300";
  if (state === "pending" || state === "skipped")
    return <span aria-hidden className={cn(ring, state === "pending" ? "ui:bg-background-200" : "ui:bg-background-100")} />;
  return (
    <span aria-hidden className={cn(ring, "ui:bg-background-100")}>
      {state === "running" && <Spinner className="ui:size-2.5 ui:text-primary" />}
      {state === "ok" && <Check className="ui:size-2.5 ui:text-malbec-status-ok" strokeWidth={3} />}
      {state === "failed" && <X className="ui:size-2.5 ui:text-malbec-status-down" strokeWidth={3} />}
    </span>
  );
}

/** The hand-drawn oval, one stroke that overshoots the turn like a pen does. */
const CIRCLE =
  "M160 6.2C127 0.8 58 2.6 27 13.1 -4 23.9 8 43.4 46 51.3 84 59.2 154 55.1 181 43.6 " +
  "207 32.8 198 16.6 165 9.1 153 6.4 138 5.4 122 5.9 C110 6.3 100 7.4 92 9.2";

/**
 * Circles the destination by hand inside the subtitle, in the destination's colour. The text keeps its
 * colour: it's a mark, not green text. `inline-block` + `nowrap` so the oval never crosses a line
 * break; the side air comes from padding, cancelled by a negative margin in full on the right and
 * only in part on the left, so the stroke clears the previous word.
 */
function ShareDialogHighlight({ children }: { children: React.ReactNode }) {
  const to = React.useContext(ShareDialogContext);
  return (
    // The right overhang is given back in full, so punctuation that follows («…en Malbec Booking.») sits
    // inside the oval, as in Live. On the left only 0.15em is: the space before is narrower than the
    // overhang, and given back in full the stroke touched the previous word («con(Malbec»).
    <span className="ui:relative ui:-ml-[0.15em] ui:-mr-[0.75em] ui:inline-block ui:whitespace-nowrap ui:px-[0.75em]">
      {children}
      <svg
        aria-hidden
        data-slot="share-highlight"
        className="ui:pointer-events-none ui:absolute ui:left-0 ui:top-[47%] ui:h-[2.15em] ui:w-full ui:-translate-y-1/2 ui:overflow-visible"
        preserveAspectRatio="none"
        viewBox="0 0 200 56"
        style={{ color: to ? `var(--color-malbec-product-${to})` : undefined }}
      >
        <path
          d={CIRCLE}
          fill="none"
          opacity="0.9"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
      </svg>
    </span>
  );
}
ShareDialogHighlight.displayName = "ShareDialog.Highlight";

type ShareDialogComponent = typeof ShareDialogRoot & { Highlight: typeof ShareDialogHighlight };

export const ShareDialog = ShareDialogRoot as ShareDialogComponent;
ShareDialog.Highlight = ShareDialogHighlight;
