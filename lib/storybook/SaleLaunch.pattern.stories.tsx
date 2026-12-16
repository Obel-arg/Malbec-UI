import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { Badge } from "../Badge/Badge";
import { Button } from "../Button/Button";
import { DotSpiral } from "../DotSpiral/DotSpiral";
import { GlowBackdrop } from "../GlowBackdrop/GlowBackdrop";
import { LiveIndicator } from "../LiveIndicator/LiveIndicator";
import { RollingDigits } from "../SlotNumber/RollingDigits";
import { SlotNumber } from "../SlotNumber/SlotNumber";
import { Tile } from "../Tile/Tile";
import { cn } from "../utils/cn";

/**
 * The sale-launch page of Malbec Live (/ticketing/salidas/:id, Isa's workshop, 14/12/2026) is not a component: it
 * is a composition of `DotSpiral`, `GlowBackdrop`, `RollingDigits`, `SlotNumber`, `Tile`, `LiveIndicator` and
 * `Badge`. Its main block is one piece that goes from the scheduled card to the live view without unmounting.
 * Scheduled: a card with the spiral as a loader (the halo follows it), the countdown, the opening and the chips.
 * At zero the clock leaves and "waiting for the first data" stays with the loader. When the data arrives, the loader
 * settles into what sold, the card dissolves into the page and the figure and the tiles come in.
 *
 * The data, the copy, the permissions (revenue) and the polling come from the app: these stories fix the look.
 */
const meta = {
  title: "Patterns/Sale launch",
  parameters: { layout: "padded", malbecTheme: "live" },
  tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

type Phase = "scheduled" | "waiting" | "live" | "finished";

const MORPH = "ui:motion-safe:duration-[900ms] ui:motion-safe:ease-in-out";
const GLASS = "ui:bg-malbec-tile ui:shadow-[inset_0_1px_0_white,0_0_0_1px_var(--color-malbec-tile-ring)]";
const fmt = (n: number) => n.toLocaleString("es-AR");
const CAPACITY = 45_000;

/**
 * One line per ticketing platform while the sale is tracked (MLIVE-514): minute by minute, the next hourly cut, or
 * still without data. With a single platform and no per-platform state, the header keeps the one "next cut" line.
 */
type PlatformState = { name: string; line: string };
const ONE_PLATFORM: PlatformState[] = [{ name: "Ticketek", line: "" }];
const TWO_PLATFORMS: PlatformState[] = [
  { name: "AllAccess", line: "AllAccess · Minuto a minuto" },
  { name: "Ticketek", line: "Ticketek · Próximo corte 21:05" },
];
const platformNames = (platforms: PlatformState[]) => platforms.map((p) => p.name).join(", ");

// ─── Header ───────────────────────────────────────────────────────────────────

function StatusBadge({ phase }: { phase: Phase }) {
  if (phase === "finished")
    return (
      <Badge variant="emerald">
        <Badge.Text>Terminada</Badge.Text>
      </Badge>
    );
  if (phase === "live")
    return (
      <Badge variant="neutral">
        <LiveIndicator />
        <Badge.Text>En vivo</Badge.Text>
      </Badge>
    );
  return (
    <Badge variant="violet">
      <Badge.Text>Programada</Badge.Text>
    </Badge>
  );
}

function Header({ phase, platforms }: { phase: Phase; platforms: PlatformState[] }) {
  const opened = phase === "live" || phase === "finished";
  const perPlatform = phase === "live" && platforms.some((p) => p.line);
  return (
    <div className="ui:flex ui:flex-wrap ui:items-start ui:justify-between ui:gap-3">
      <div className="ui:min-w-0">
        <div className="ui:flex ui:flex-wrap ui:items-center ui:gap-2.5">
          <h1 className="ui:m-0 ui:text-[22px] ui:font-semibold ui:tracking-[-0.02em] ui:text-malbec-ink">Duki · Ameri Tour</h1>
          <StatusBadge phase={phase} />
        </div>
        <p className="ui:m-0 ui:mt-1 ui:text-[13px] ui:text-malbec-muted-text">
          {platformNames(platforms)} · 3 funciones · {opened ? "abrió" : "abre"} el lun 15/12, 10:00
          {phase === "live" && !perPlatform && " · Próximo corte en ~4 min"}
        </p>
        {perPlatform && (
          <ul className="ui:m-0 ui:mt-1 ui:flex ui:list-none ui:flex-wrap ui:gap-x-4 ui:gap-y-0.5 ui:p-0 ui:text-[13px] ui:text-malbec-muted-text">
            {platforms.map((p) => (
              <li key={p.name}>{p.line}</li>
            ))}
          </ul>
        )}
      </div>
      <div className="ui:flex ui:items-center ui:gap-2">
        <Button variant="outline">
          <Button.Text>Editar</Button.Text>
        </Button>
        <Button variant="outline">
          <Button.Text>Exportar</Button.Text>
        </Button>
      </div>
    </div>
  );
}

// ─── Main block ───────────────────────────────────────────────────────────────

function Countdown({ seconds, platforms }: { seconds: number; platforms: PlatformState[] }) {
  const units: [number, string][] = [
    ...(seconds >= 86_400 ? [[Math.floor(seconds / 86_400), "días"] as [number, string]] : []),
    [Math.floor(seconds / 3600) % 24, "h"],
    [Math.floor(seconds / 60) % 60, "min"],
    [seconds % 60, "seg"],
  ];
  return (
    <div className="ui:flex ui:min-w-0 ui:flex-col ui:gap-1.5">
      <p className="ui:m-0 ui:text-[15px] ui:text-malbec-muted-text">Abre en</p>
      <p className="ui:m-0 ui:flex ui:flex-wrap ui:items-baseline ui:justify-center ui:gap-y-1 ui:text-[24px] ui:font-normal ui:leading-[1.2] ui:tracking-[-0.8px] ui:text-malbec-ink ui:tabular-nums ui:sm:justify-start ui:sm:text-[clamp(32px,3.6vw,50px)] ui:sm:tracking-[-2.2px]">
        {units.map(([value, label]) => (
          <span key={label} className="ui:inline-flex ui:items-baseline">
            <RollingDigits text={String(value).padStart(2, "0")} />
            <span className="ui:ml-0.5 ui:mr-2 ui:text-[12px] ui:tracking-normal ui:text-malbec-muted-text ui:sm:ml-1 ui:sm:mr-3.5 ui:sm:text-[15px]">
              {label}
            </span>
          </span>
        ))}
      </p>
      <p className="ui:m-0 ui:mt-1.5 ui:text-[17.5px] ui:font-light ui:tracking-[-0.3px] ui:text-malbec-ink">
        lun 15/12, 10:00
      </p>
      <ul className="ui:m-0 ui:mt-3 ui:flex ui:list-none ui:flex-wrap ui:justify-center ui:gap-2 ui:p-0 ui:sm:justify-start">
        {[platformNames(platforms), "3 funciones", "45.000 de aforo"].map((chip) => (
          <li
            key={chip}
            className={cn(
              "ui:inline-flex ui:h-[30px] ui:items-center ui:justify-center ui:whitespace-nowrap ui:rounded-[8px] ui:px-3 ui:text-[12.5px] ui:text-malbec-icon",
              GLASS,
            )}
          >
            {chip}
          </li>
        ))}
      </ul>
    </div>
  );
}

function LiveFigure({ sold, lastWindow }: { sold: number; lastWindow: number | null }) {
  return (
    <div className="ui:min-w-0">
      <p className="ui:m-0 ui:text-[46px] ui:font-normal ui:leading-[1.2] ui:tracking-[-1.6px] ui:text-malbec-ink ui:tabular-nums ui:sm:text-[clamp(40px,4.4vw,60px)] ui:sm:tracking-[-2.2px]">
        <SlotNumber text={fmt(sold)} />
      </p>
      <p className="ui:m-0 ui:mt-0.5 ui:text-[15px] ui:text-malbec-muted-text">
        {Math.round((sold / CAPACITY) * 100)} % de {fmt(CAPACITY)}
      </p>
      <p className="ui:m-0 ui:mt-2 ui:text-[12.5px] ui:text-malbec-muted-text ui:sm:mt-2.5 ui:sm:text-[13px]">
        Últimos 10 minutos{" "}
        <span className="ui:font-medium ui:text-malbec-ink ui:tabular-nums">
          {lastWindow === null ? "—" : `+${fmt(lastWindow)}`}
        </span>
        {" · "}
        <span className="ui:text-[12px]">
          Último dato de la ticketera <span className="ui:font-medium ui:text-malbec-ink ui:tabular-nums">21:04</span>
        </span>
      </p>
    </div>
  );
}

/**
 * All side by side (Isa's workshop, 15/12/2026, «A»): one row, three with revenue and two without. Each tile takes the
 * width of its content. If three don't fit in the column (a phone, or the side column of a 1280px screen), revenue
 * goes on top at full width and the other two below, side by side: never one alone at the end. It measures the
 * column with a container query, not the screen.
 */
function LiveTiles({ revenue }: { revenue: boolean }) {
  const tiles = [
    revenue && { key: "revenue", value: "$ 44.956.800.000", label: "Recaudación" },
    { key: "over90", value: "2 / 3", label: "Más del 90 % vendido" },
    { key: "since", value: "11 h 04 min", label: "Desde la apertura" },
  ].filter(Boolean) as { key: string; value: string; label: string }[];
  const three = tiles.length === 3;
  return (
    <div className="ui:@container ui:mt-3 ui:w-full ui:sm:col-span-2 ui:sm:mt-0 ui:xl:col-span-1">
      <div className={cn("ui:grid ui:w-full ui:grid-cols-2 ui:gap-2", three && "ui:@min-[460px]:grid-cols-[auto_auto_auto]")}>
        {tiles.map((tile, i) => (
          <Tile
            key={tile.key}
            value={tile.value}
            label={tile.label}
            className={three && i === 0 ? "ui:col-span-2 ui:@min-[460px]:col-span-1" : undefined}
          />
        ))}
      </div>
    </div>
  );
}

function SaleLaunchMain({
  phase,
  sold,
  lastWindow,
  revenue = true,
  countdown,
  platforms,
}: {
  phase: Phase;
  sold: number;
  lastWindow: number | null;
  revenue?: boolean;
  countdown: number;
  platforms: PlatformState[];
}) {
  const sectionRef = React.useRef<HTMLElement>(null);
  const setFill = React.useCallback((p: number) => sectionRef.current?.style.setProperty("--fill", p.toFixed(3)), []);
  const card = phase === "scheduled" || phase === "waiting";
  const showLive = !card;

  return (
    <section
      ref={sectionRef}
      className={cn(
        "malbec-font-sans ui:relative ui:isolate ui:grid ui:items-center ui:justify-items-center ui:text-center ui:motion-safe:transition-[padding,column-gap,row-gap] ui:sm:justify-items-start ui:sm:text-left",
        MORPH,
        card
          ? "ui:grid-cols-1 ui:gap-6 ui:px-4 ui:py-8 ui:sm:grid-cols-[160px_minmax(0,1fr)] ui:sm:gap-[64px] ui:sm:px-12 ui:sm:py-6"
          : "ui:grid-cols-1 ui:gap-2.5 ui:p-0 ui:sm:grid-cols-[150px_minmax(0,1fr)] ui:sm:gap-x-10 ui:sm:gap-y-5 ui:xl:grid-cols-[150px_minmax(0,1fr)_minmax(0,1.15fr)]",
      )}
    >
      {/* The scheduled card: live, it dissolves into the page. */}
      <span
        aria-hidden
        className={cn(
          "ui:pointer-events-none ui:absolute ui:inset-0 ui:isolate ui:-z-10 ui:overflow-hidden ui:rounded-xl ui:bg-background-100 ui:shadow-[inset_0_1.5px_0_white,inset_0_-1px_0_var(--color-background-200)] ui:motion-safe:transition-opacity",
          MORPH,
          card ? "ui:opacity-100" : "ui:opacity-0",
        )}
      >
        <GlowBackdrop />
      </span>
      <DotSpiral
        total={CAPACITY}
        value={showLive ? sold : undefined}
        onProgress={setFill}
        className={cn(
          "ui:motion-safe:transition-[width,height,margin]",
          MORPH,
          card ? "ui:size-[150px] ui:sm:size-[160px]" : "ui:-mb-1.5 ui:size-[128px] ui:sm:mb-0 ui:sm:size-[150px]",
        )}
      />
      <div className="ui:min-w-0 ui:w-full">
        {phase === "scheduled" && <Countdown seconds={countdown} platforms={platforms} />}
        {phase === "waiting" && (
          <div className="ui:flex ui:min-w-0 ui:flex-col ui:gap-1">
            <p className="ui:m-0 ui:text-[17px] ui:tracking-[-0.3px] ui:text-malbec-ink ui:sm:text-[19px]">
              Esperando el primer dato de la ticketera.
            </p>
            <p className="ui:m-0 ui:text-[13px] ui:text-malbec-muted-text">
              La venta ya abrió. Los primeros datos pueden tardar unos minutos en aparecer.
            </p>
          </div>
        )}
        {showLive && <LiveFigure sold={sold} lastWindow={phase === "finished" ? null : lastWindow} />}
      </div>
      {showLive && <LiveTiles revenue={revenue} />}
    </section>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function Page({
  phase,
  ticking = phase === "live",
  revenue,
  notice,
  platforms = ONE_PLATFORM,
}: {
  phase: Phase;
  ticking?: boolean;
  revenue?: boolean;
  notice?: string;
  platforms?: PlatformState[];
}) {
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    if (!ticking && phase !== "scheduled") return;
    const id = window.setInterval(() => setTick((v) => v + 1), phase === "scheduled" ? 1000 : 4000);
    return () => window.clearInterval(id);
  }, [ticking, phase]);
  const sold = phase === "finished" ? 44_120 : Math.min(CAPACITY, 32_418 + (ticking ? tick * 211 : 0));
  return (
    <div className="malbec-font-sans ui:flex ui:w-full ui:max-w-[1180px] ui:flex-col ui:gap-6">
      <Header phase={phase} platforms={platforms} />
      {notice && <p className="ui:m-0 ui:text-[13px] ui:text-malbec-muted-text">{notice}</p>}
      <SaleLaunchMain
        phase={phase}
        sold={sold}
        lastWindow={612 + (tick % 3) * 40}
        revenue={revenue}
        countdown={Math.max(0, 2 * 3600 + 14 * 60 + 9 - tick)}
        platforms={platforms}
      />
    </div>
  );
}

const CODE = `import { Badge, DotSpiral, GlowBackdrop, LiveIndicator, RollingDigits, SlotNumber, Tile } from "@obel-arg/malbec-ui";

const section = useRef<HTMLElement>(null);
const setFill = (p: number) => section.current?.style.setProperty("--fill", p.toFixed(3));
const card = phase === "scheduled" || phase === "waiting";

<section ref={section} className={cn("relative isolate grid items-center", card
  ? "gap-6 px-4 py-8 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-[64px] sm:px-12 sm:py-6"
  : "gap-2.5 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-x-10 xl:grid-cols-[150px_minmax(0,1fr)_minmax(0,1.15fr)]")}>
  {/* The card dissolves when the sale is live */}
  <span aria-hidden className={cn("absolute inset-0 -z-10 overflow-hidden rounded-xl bg-background-100 transition-opacity duration-[900ms]", card ? "opacity-100" : "opacity-0")}>
    <GlowBackdrop />
  </span>
  <DotSpiral total={capacity} value={card ? undefined : sold} onProgress={setFill} className={card ? "size-[150px] sm:size-[160px]" : "size-[128px] sm:size-[150px]"} />
  {/* scheduled: "Abre en" + <RollingDigits text="07" /> per unit + opening + chips
      waiting:   "Esperando el primer dato de la ticketera."
      live:      <SlotNumber text={formatInt(sold)} /> + "72 % de 45.000" + last window */}
  {/* Tiles all side by side; under 460px of column, revenue on top at full width and the other two below */}
  <div className="@container">
    <div className={cn("grid grid-cols-2 gap-2", three && "@min-[460px]:grid-cols-[auto_auto_auto]")}>
      <Tile value="$ 44.956.800.000" label="Recaudación" className="col-span-2 @min-[460px]:col-span-1" />
      <Tile value="2 / 3" label="Más del 90 % vendido" />
      <Tile value="11 h 04 min" label="Desde la apertura" />
    </div>
  </div>
</section>

{/* Header: with more than one ticketing platform, one line per platform instead of "Próximo corte en ~4 min" */}
<ul className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[13px] text-malbec-muted-text">
  <li>AllAccess · Minuto a minuto</li>
  <li>Ticketek · Próximo corte 21:05</li>
</ul>`;

const page = (props: React.ComponentProps<typeof Page>): Story => ({
  render: () => <Page {...props} />,
  parameters: { docs: { source: { code: CODE } } },
});

/** Before opening: the card with the spiral as a loader, the countdown ticking and the chips. */
export const Scheduled: Story = { name: "Programada", ...page({ phase: "scheduled" }) };

/** It opened and the ticketing platform hasn't sent the first data yet: the loader stays. */
export const Waiting: Story = { name: "Esperando el primer dato", ...page({ phase: "waiting" }) };

/** Live: the spiral lit with what sold, the slot number, and the tiles. A sale cut every 4 seconds. */
export const Live: Story = { name: "En vivo", ...page({ phase: "live" }) };

/** Live without permission to see revenue: two tiles, side by side. */
export const LiveWithoutRevenue: Story = { name: "En vivo sin recaudación", ...page({ phase: "live", revenue: false }) };

/** No new data from the platform for a while: the figure stays still and a line says since when. */
export const Stale: Story = {
  name: "Sin datos nuevos",
  ...page({ phase: "live", ticking: false, notice: "Sin datos nuevos desde las 20:51. Seguimos intentando." }),
};

/** Two ticketing platforms: the header lists each one with its own state instead of a single next cut. */
export const TwoPlatforms: Story = { name: "Dos ticketeras", ...page({ phase: "live", platforms: TWO_PLATFORMS }) };

/** One of two platforms is behind: the sale keeps going with the other, and the notice names the late one. */
export const OnePlatformStale: Story = {
  name: "Una ticketera atrasada",
  ...page({
    phase: "live",
    platforms: TWO_PLATFORMS,
    notice: "Ticketek: sin datos nuevos desde las 20:51. Seguimos intentando.",
  }),
};

/** The live tracking ended: the spiral stays lit with the last figure. */
export const Finished: Story = {
  name: "Terminada",
  ...page({
    phase: "finished",
    notice: "El seguimiento en vivo terminó. La venta se actualiza una vez por día con el dato diario de la ticketera.",
  }),
};

/** The whole opening: scheduled → waiting → the first data arrives, the loader settles and the card dissolves. */
export const Opening: Story = {
  name: "Apertura",
  render: () => {
    const [phase, setPhase] = React.useState<Phase>("scheduled");
    const next: Record<Phase, Phase> = { scheduled: "waiting", waiting: "live", live: "scheduled", finished: "scheduled" };
    const label: Record<Phase, string> = {
      scheduled: "Abrir la venta",
      waiting: "Llega el primer dato",
      live: "Volver a programada",
      finished: "Volver a programada",
    };
    return (
      <div className="ui:flex ui:w-full ui:flex-col ui:gap-4">
        <div>
          <Button variant="outline" onClick={() => setPhase(next[phase])}>
            <Button.Text>{label[phase]}</Button.Text>
          </Button>
        </div>
        <Page phase={phase} />
      </div>
    );
  },
  parameters: { docs: { source: { code: CODE } } },
};
