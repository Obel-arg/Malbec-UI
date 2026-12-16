import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { DotSpiral } from "../DotSpiral/DotSpiral";
import { GlowBackdrop } from "../GlowBackdrop/GlowBackdrop";
import { LiveIndicator } from "../LiveIndicator/LiveIndicator";
import { SlotNumber } from "../SlotNumber/SlotNumber";
import { cn } from "../utils/cn";

/**
 * The sale-launch banner of the Live home (MLIVE-499, Isa's workshop, 14/12/2026) is not a component: it is a
 * composition of `GlowBackdrop`, `DotSpiral`, `LiveIndicator` and `SlotNumber`. Every launch that is live or opens
 * today goes in one card. The main one goes on top with the spiral (lit with what sold, or a loader if it hasn't
 * opened). The others are small, without a spiral: on the right if there are one or two, in a row below if there
 * are more (on a phone they slide). Tapping another live one makes it the main one. With none, nothing is drawn.
 *
 * Which launches show, which is the main one and the copy come from the app: these stories only fix the look.
 */
const meta = {
  title: "Patterns/Sale launch banner",
  parameters: { layout: "padded", malbecTheme: "live" },
  tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

// ─── Demo data ────────────────────────────────────────────────────────────────

const W = "https://upload.wikimedia.org/wikipedia/commons/thumb/";
const PHOTO = {
  joao: W + "d/d5/Jo%C3%A3o_Gomes_-_Se_Joga_no_Vulc%C3%A3o_2024.png/330px-Jo%C3%A3o_Gomes_-_Se_Joga_no_Vulc%C3%A3o_2024.png",
  aitana: W + "4/49/Aitana_GHD.jpg/330px-Aitana_GHD.jpg",
  duki: W + "d/da/El_Duki.png/330px-El_Duki.png",
};

type Launch =
  | { kind: "live"; name: string; photos: string[]; opened: string; general?: string; sold: number; capacity: number | null; lastWindow: number | null }
  | { kind: "soon"; name: string; photos: string[]; opens: string; general?: boolean; inTime: string; clock: [number, string][]; platforms: string[]; dates: number };

const LIVE_A: Launch = { kind: "live", name: "Duki · Ameri Tour", photos: [PHOTO.duki], opened: "abrió a las 10:00", general: "Venta general en 2 d 4 h", sold: 32_418, capacity: 45_000, lastWindow: 612 };
const LIVE_B: Launch = { kind: "live", name: "Aitana · Cuarto Azul", photos: [PHOTO.aitana], opened: "abrió a las 12:00", sold: 9_840, capacity: 18_000, lastWindow: 214 };
const LIVE_C: Launch = { kind: "live", name: "Joao Gomes y Aitana", photos: [PHOTO.joao, PHOTO.aitana], opened: "abrió a las 14:00", sold: 2_310, capacity: null, lastWindow: null };
const SOON_A: Launch = { kind: "soon", name: "Joao Gomes · Gira 2027", photos: [PHOTO.joao], opens: "Abre a las 18:00", inTime: "3 h 20 min", clock: [[3, "h"], [20, "min"]], platforms: ["Ticketek", "AllAccess"], dates: 2 };
const SOON_B: Launch = { kind: "soon", name: "Babasónicos", photos: [], opens: "Venta general · abre a las 20:00", general: true, inTime: "5 h 20 min", clock: [[5, "h"], [20, "min"]], platforms: ["AllAccess"], dates: 1 };
const SOON_DAYS: Launch = { kind: "soon", name: "Duki · Estadio River", photos: [PHOTO.duki], opens: "Abre el jue 18/12, 10:00", inTime: "2 d 18 h", clock: [[2, "días"], [18, "h"], [0, "min"]], platforms: ["Ticketek"], dates: 3 };

const fmt = (n: number | null) => (n === null ? "—" : n.toLocaleString("es-AR"));
const pctOf = (l: Extract<Launch, { kind: "live" }>) =>
  l.capacity ? `${Math.min(100, Math.round((l.sold / l.capacity) * 100))} % de ${fmt(l.capacity)}` : "vendidas";

// ─── Pieces of the pattern ────────────────────────────────────────────────────

const FIGURE = "ui:block ui:font-normal ui:tabular-nums ui:leading-none ui:text-malbec-ink";
const FOCUS = "ui:focus-visible:outline-none ui:focus-visible:ring-2 ui:focus-visible:ring-inset ui:focus-visible:ring-focus";
const GLASS = "ui:bg-malbec-tile ui:shadow-[inset_0_1px_0_white,0_0_0_1px_var(--color-malbec-tile-ring)]";
const MINI = cn(
  "ui:group ui:flex ui:min-w-0 ui:flex-col ui:items-start ui:rounded-[14px] ui:px-3.5 ui:py-3 ui:text-left ui:transition-colors ui:hover:bg-white",
  GLASS,
  FOCUS,
);

/** The artists' photos, round and overlapped (up to three), before the name. `alt=""`: the name is next to them. */
function Avatars({ photos, size }: { photos: string[]; size: number }) {
  if (photos.length === 0) return null;
  return (
    <span className="ui:flex ui:shrink-0">
      {photos.slice(0, 3).map((src, i) => (
        <img
          key={src}
          alt=""
          src={src}
          width={size}
          height={size}
          style={{ width: size, height: size }}
          className={cn(
            "ui:rounded-full ui:bg-background-200 ui:object-cover ui:ring-2 ui:ring-background-100",
            i > 0 && "ui:-ml-1.5",
          )}
        />
      ))}
    </span>
  );
}

function Chevron() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="ui:size-3.5 ui:shrink-0 ui:text-malbec-subtle-text ui:transition-[color,transform] ui:group-hover:translate-x-0.5 ui:group-hover:text-primary"
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

function Name({ launch, size }: { launch: Launch; size: "main" | "mini" }) {
  const main = size === "main";
  return (
    <p
      className={cn(
        "ui:flex ui:min-w-0 ui:items-center ui:gap-2 ui:text-malbec-ink ui:transition-colors ui:group-hover:text-primary",
        main
          ? "ui:justify-center ui:text-[15px] ui:font-semibold ui:tracking-[-0.2px] ui:sm:justify-start"
          : "ui:mt-1.5 ui:w-full ui:text-[13px] ui:font-medium",
      )}
    >
      <Avatars photos={launch.photos} size={main ? 24 : 20} />
      <span className={cn("ui:min-w-0", main ? "ui:sm:truncate" : "ui:truncate")}>{launch.name}</span>
    </p>
  );
}

/** The main launch: spiral, photos and name, and the thin figure. The whole piece links to the launch. */
function Main({ launch, onProgress }: { launch: Launch; onProgress: (p: number) => void }) {
  const live = launch.kind === "live";
  return (
    <a
      href="#"
      onClick={(e) => e.preventDefault()}
      className={cn(
        "ui:group ui:flex ui:min-w-0 ui:flex-col ui:items-center ui:gap-4 ui:rounded-lg ui:text-center ui:sm:flex-row ui:sm:gap-12 ui:sm:text-left",
        FOCUS,
      )}
    >
      <DotSpiral
        key={launch.name}
        total={live ? launch.capacity : null}
        value={live ? launch.sold : undefined}
        onProgress={onProgress}
        className="ui:size-[112px] ui:shrink-0 ui:sm:size-[140px]"
      />
      <div className="ui:min-w-0 ui:flex-1">
        {launch.kind === "live" ? (
          <>
            <div className="ui:flex ui:flex-wrap ui:items-center ui:justify-center ui:gap-x-2.5 ui:gap-y-1 ui:text-[12.5px] ui:text-malbec-muted-text ui:sm:justify-start">
              <span className="ui:inline-flex ui:h-[22px] ui:items-center ui:gap-1.5 ui:rounded-[6px] ui:bg-background-300 ui:px-2 ui:text-[12px] ui:font-medium ui:text-malbec-ink">
                <LiveIndicator />
                En vivo
              </span>
              <span>
                {launch.opened}
                {launch.general && ` · ${launch.general}`}
              </span>
            </div>
            <div className="ui:mt-2">
              <Name launch={launch} size="main" />
            </div>
            <span className={cn(FIGURE, "ui:mt-3 ui:text-[40px] ui:tracking-[-1.4px] ui:sm:text-[52px] ui:sm:tracking-[-2px]")}>
              <SlotNumber text={fmt(launch.sold)} />
            </span>
            <p className="ui:mt-2 ui:text-[13px] ui:text-malbec-muted-text">
              {pctOf(launch)} · Último tramo{" "}
              <span className="ui:font-medium ui:tabular-nums ui:text-malbec-ink">
                {launch.lastWindow === null ? "—" : `+${fmt(launch.lastWindow)}`}
              </span>
            </p>
          </>
        ) : (
          <>
            <Name launch={launch} size="main" />
            <p className="ui:mt-2.5 ui:text-[13px] ui:text-malbec-muted-text">
              {launch.general ? "La venta general abre en" : "Abre en"}
            </p>
            <p className={cn(FIGURE, "ui:mt-1.5 ui:flex ui:items-baseline ui:justify-center ui:text-[40px] ui:tracking-[-1.4px] ui:sm:justify-start ui:sm:text-[52px] ui:sm:tracking-[-2px]")}>
              {launch.clock.map(([value, label]) => (
                <span key={label} className="ui:inline-flex ui:items-baseline">
                  {String(value).padStart(2, "0")}
                  <span className="ui:ml-1 ui:mr-3 ui:text-[13px] ui:tracking-normal ui:text-malbec-muted-text">{label}</span>
                </span>
              ))}
            </p>
            <p className="ui:mt-2 ui:text-[15px] ui:font-light ui:text-malbec-ink">{launch.opens}</p>
            <ul className="ui:mt-2.5 ui:flex ui:flex-wrap ui:justify-center ui:gap-1.5 ui:sm:justify-start">
              {[...launch.platforms, `${launch.dates} ${launch.dates === 1 ? "fecha" : "fechas"}`].map((chip) => (
                <li
                  key={chip}
                  className={cn("ui:inline-flex ui:h-[26px] ui:items-center ui:rounded-[8px] ui:px-2.5 ui:text-[12px] ui:text-malbec-icon", GLASS)}
                >
                  {chip}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <span className="ui:hidden ui:sm:block">
        <Chevron />
      </span>
    </a>
  );
}

/** A small launch, without a spiral: what sold, or how long until it opens. A live one becomes the main one. */
function Mini({ launch, onPin, className }: { launch: Launch; onPin: () => void; className?: string }) {
  if (launch.kind === "live") {
    return (
      <button type="button" title="Ver como principal" onClick={onPin} className={cn(MINI, className)}>
        <span className="ui:flex ui:items-center ui:gap-1.5 ui:text-[11.5px] ui:font-medium ui:text-malbec-icon">
          <LiveIndicator />
          En vivo
        </span>
        <Name launch={launch} size="mini" />
        <span className={cn(FIGURE, "ui:mt-2 ui:text-[22px] ui:tracking-[-0.6px]")}>
          <SlotNumber text={fmt(launch.sold)} />
        </span>
        <span className="ui:mt-1 ui:text-[12px] ui:text-malbec-muted-text">{pctOf(launch)}</span>
      </button>
    );
  }
  return (
    <a href="#" onClick={(e) => e.preventDefault()} className={cn(MINI, className)}>
      <span className="ui:text-[11.5px] ui:text-malbec-muted-text">{launch.opens}</span>
      <Name launch={launch} size="mini" />
      <span className={cn(FIGURE, "ui:mt-2 ui:text-[22px] ui:tracking-[-0.6px]")}>en {launch.inTime}</span>
      <span className="ui:mt-1 ui:text-[12px] ui:text-malbec-muted-text">
        {launch.dates} {launch.dates === 1 ? "fecha" : "fechas"} · {launch.platforms.join(", ")}
      </span>
    </a>
  );
}

/** The card: one or two more go on the right of the main one, more go in a row below (sliding on a phone). */
function Banner({ launches }: { launches: Launch[] }) {
  const cardRef = React.useRef<HTMLElement>(null);
  const [mainIndex, setMainIndex] = React.useState(0);
  // A sale cut every few seconds, so the slot number and the spiral's beat can be seen.
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    const id = window.setInterval(() => setTick((v) => v + 1), 4000);
    return () => window.clearInterval(id);
  }, []);
  const ticking = launches.map((l, i): Launch => {
    if (l.kind !== "live") return l;
    const sold = l.sold + tick * (180 + i * 97);
    return { ...l, sold: l.capacity ? Math.min(l.capacity, sold) : sold };
  });
  const main = ticking[mainIndex]!;
  const rest = ticking.filter((_, i) => i !== mainIndex);
  const side = rest.length > 0 && rest.length <= 2;
  const columns = rest.length >= 4 ? "ui:lg:grid-cols-4" : rest.length === 3 ? "ui:lg:grid-cols-3" : "";
  const setFill = React.useCallback((p: number) => cardRef.current?.style.setProperty("--fill", p.toFixed(3)), []);

  return (
    <section
      ref={cardRef}
      className="malbec-font-sans ui:relative ui:isolate ui:overflow-hidden ui:rounded-xl ui:bg-background-100 ui:px-4 ui:py-6 ui:shadow-[inset_0_1.5px_0_white,inset_0_-1px_0_var(--color-background-200)] ui:sm:px-10"
    >
      <GlowBackdrop />
      <div className={side ? "ui:lg:grid ui:lg:grid-cols-[minmax(0,1fr)_340px] ui:lg:items-center ui:lg:gap-10" : ""}>
        <Main launch={main} onProgress={setFill} />
        {rest.length > 0 && (
          <div
            className={cn(
              "ui:-mx-4 ui:mt-6 ui:flex ui:snap-x ui:snap-mandatory ui:gap-2.5 ui:overflow-x-auto ui:px-4 ui:pb-1 ui:sm:mx-0 ui:sm:grid ui:sm:grid-cols-2 ui:sm:overflow-visible ui:sm:px-0 ui:sm:pb-0",
              side ? "ui:lg:mt-0 ui:lg:flex ui:lg:flex-col" : columns,
            )}
          >
            {rest.map((launch) => (
              <Mini
                key={launch.name}
                launch={launch}
                className="ui:shrink-0 ui:basis-[78%] ui:snap-start ui:sm:basis-auto"
                onPin={() => setMainIndex(ticking.indexOf(launch))}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

const CODE = `import { DotSpiral, GlowBackdrop, LiveIndicator, SlotNumber } from "@obel-arg/malbec-ui";

const card = useRef<HTMLElement>(null);
const setFill = (p: number) => card.current?.style.setProperty("--fill", p.toFixed(3));

<section ref={card} className="relative isolate overflow-hidden rounded-xl bg-background-100 px-4 py-6 sm:px-10
  shadow-[inset_0_1.5px_0_white,inset_0_-1px_0_var(--color-background-200)]">
  <GlowBackdrop />
  <div className={side ? "lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-center lg:gap-10" : ""}>
    <Link href={href} className="group flex flex-col items-center gap-4 text-center sm:flex-row sm:gap-12 sm:text-left">
      <DotSpiral total={capacity} value={live ? sold : undefined} onProgress={setFill} className="size-[112px] sm:size-[140px]" />
      …  {/* En vivo: <LiveIndicator /> + name + <SlotNumber text={formatInt(sold)} />; programada: the clock */}
    </Link>
    {/* the others: on the right with 1–2, in a row of 3–4 below with more; on a phone they slide */}
  </div>
</section>`;

const story = (launches: Launch[]): Story => ({
  render: () => (
    <div className="ui:w-full ui:max-w-[1080px]">
      <Banner launches={launches} />
    </div>
  ),
  parameters: { docs: { source: { code: CODE } } },
});

/** One launch live: the spiral lit with what sold, a sale cut every few seconds. */
export const OneLive: Story = { name: "Una en vivo", ...story([LIVE_A]) };

/** Two live: the other one on the right. Tapping it makes it the main one. */
export const TwoLive: Story = { name: "Dos en vivo", ...story([LIVE_A, LIVE_B]) };

/** Live and one that opens today, on the right. */
export const LiveAndToday: Story = { name: "En vivo y una de hoy", ...story([LIVE_A, SOON_A]) };

/** Three live and two today: the others in a row of four below. */
export const ManyLaunches: Story = { name: "Tres en vivo y dos de hoy", ...story([LIVE_A, LIVE_B, LIVE_C, SOON_A, SOON_B]) };

/** Only one that opens today: the spiral is a loader and the halo follows it. */
export const OnlyToday: Story = { name: "Solo una de hoy", ...story([SOON_A]) };

/** The next opening is days away: the clock shows days first. */
export const OpensInDays: Story = { name: "Abre en días", ...story([SOON_DAYS, SOON_B]) };

/** A live launch without a capacity: the spiral is decorative and the line says "vendidas". */
export const NoCapacity: Story = { name: "En vivo sin aforo", ...story([LIVE_C]) };
