import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { Bell, CalendarDays, Handshake, Users } from "../icons";
import { Button } from "../Button/Button";
import { MalbecLabelsProvider } from "../i18n/MalbecLabelsProvider";
import { Select } from "../Select/Select";
import { ProductLockup } from "./ProductLockup";
import { MALBEC_PRODUCTS, type MalbecProduct } from "./products";
import { ShareChip } from "./ShareChip";
import { ShareDialog, type ShareDialogPhase, type ShareDialogStep } from "./ShareDialog";
import { ShareShopWindow } from "./ShareShopWindow";

/**
 * The share between products, ported from Malbec Live (UI-16, approved by Isa on 21/12/2026): the
 * offer, the steps revealed one by one and, when everything went through, the lockup linking and the
 * card closing on its own. Every app uses the same piece; what to share, with whom, permissions and
 * analytics stay in the app, and every text comes in by props.
 *
 * ```tsx
 * <ShareDialog
 *   open={open}
 *   onOpenChange={setOpen}
 *   from="live"
 *   to="booking"
 *   stage={result || pending ? "progress" : "offer"}
 *   title="¿Compartir la venta con la agencia?"
 *   subtitle={<>La venta se comparte con <ShareDialog.Highlight>Malbec Booking</ShareDialog.Highlight></>}
 *   bullets={[{ icon: <Users />, text: "La agencia ve la venta de este show." }]}
 *   onShare={share}
 *   phases={[{ key: "ticketing", steps }]}
 *   resolved={result !== null}
 *   succeeded={result?.shared}
 *   autoClose
 * />
 * ```
 */
const meta = {
  title: "Components/Share",
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <MalbecLabelsProvider locale="es">
        <Story />
      </MalbecLabelsProvider>
    ),
  ],
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const BULLETS = [
  { icon: <Users />, text: "La agencia de Los Faroles ve la venta de este show, siempre actualizada." },
  { icon: <CalendarDays />, text: "Se comparten las tres fechas del show." },
  { icon: <Bell />, text: "La agencia recibe un aviso en su bandeja de Malbec Booking." },
  { icon: <Handshake />, text: "Todo queda en un mismo lugar, sin planillas de ida y vuelta." },
];

const SUBTITLE = (
  <>
    La venta se comparte con <ShareDialog.Highlight>Malbec Booking</ShareDialog.Highlight>
  </>
);

const STEPS_OK: ShareDialogStep[] = [
  { key: "linked", label: "Artista vinculado a Malbec", status: "ok" },
  { key: "catalog", label: "Artista en el catálogo de Booking", status: "ok" },
  { key: "agency", label: "Agencia encontrada", status: "ok" },
  { key: "connection", label: "Conexión entre Live y Booking", status: "skipped" },
  { key: "shared", label: "Venta compartida", status: "ok" },
];

const STEPS_FAILED: ShareDialogStep[] = [
  ...STEPS_OK.slice(0, 3),
  {
    key: "connection",
    label: "Conexión entre Live y Booking",
    status: "failed",
    message: "La agencia todavía no aceptó la conexión.",
  },
  { key: "shared", label: "Venta compartida", status: "skipped" },
];

const OFFER_CODE = `import { ShareDialog, Select } from "@obel-arg/malbec-ui";
import { Users, CalendarDays, Bell } from "@obel-arg/malbec-ui/icons";

const [agency, setAgency] = useState<string | null>(null);

<ShareDialog
  open={open}
  onOpenChange={setOpen}
  from="live"
  to="booking"
  stage="offer"
  title="¿Compartir la venta con la agencia?"
  subtitle={<>La venta se comparte con <ShareDialog.Highlight>Malbec Booking</ShareDialog.Highlight></>}
  bullets={[
    { icon: <Users />, text: "La agencia de Los Faroles ve la venta de este show, siempre actualizada." },
    { icon: <CalendarDays />, text: "Se comparten las tres fechas del show." },
    { icon: <Bell />, text: "La agencia recibe un aviso en su bandeja de Malbec Booking." },
  ]}
  ready={agency !== null}
  pending={sharing}
  onShare={share}
>
  <Select value={agency ?? undefined} onValueChange={setAgency}>
    <Select.Trigger aria-label="Elegí la agencia">
      <Select.Value placeholder="Elegí la agencia" />
    </Select.Trigger>
    <Select.Content position="popper" sideOffset={6}>
      <Select.Item value="norte">Agencia Norte</Select.Item>
      <Select.Item value="sur">Agencia Sur</Select.Item>
    </Select.Content>
  </Select>
</ShareDialog>`;

function OfferDemo() {
  const [open, setOpen] = React.useState(true);
  const [agency, setAgency] = React.useState<string | null>(null);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Button.Text>Compartir con Booking</Button.Text>
      </Button>
      <ShareDialog
        open={open}
        onOpenChange={setOpen}
        from="live"
        to="booking"
        stage="offer"
        title="¿Compartir la venta con la agencia?"
        subtitle={SUBTITLE}
        bullets={BULLETS.slice(0, 3)}
        ready={agency !== null}
        onShare={() => setOpen(false)}
      >
        <Select value={agency ?? undefined} onValueChange={setAgency}>
          <Select.Trigger aria-label="Elegí la agencia">
            <Select.Value placeholder="Elegí la agencia" />
          </Select.Trigger>
          <Select.Content position="popper" sideOffset={6}>
            <Select.Item value="norte">Agencia Norte</Select.Item>
            <Select.Item value="sur">Agencia Sur</Select.Item>
          </Select.Content>
        </Select>
      </ShareDialog>
    </>
  );
}

/** The offer, with what the destination asks for (here, the agency) as children. */
export const Offer: Story = {
  render: () => <OfferDemo />,
  parameters: { docs: { source: { code: OFFER_CODE } } },
};

const FLOW_CODE = `import { ShareDialog } from "@obel-arg/malbec-ui";

const [result, setResult] = useState<ShareResult | null>(null);
const [pending, setPending] = useState(false);

async function share() {
  setPending(true);
  setResult(await shareWithBooking(showId)); // the app's own request
  setPending(false);
}

<ShareDialog
  open={open}
  onOpenChange={(next) => {
    setOpen(next);
    if (!next) setResult(null);
  }}
  from="live"
  to="booking"
  stage={pending || result ? "progress" : "offer"}
  title={pending || result ? "Compartiendo con Booking" : "¿Compartir la venta con la agencia?"}
  subtitle={<>La venta se comparte con <ShareDialog.Highlight>Malbec Booking</ShareDialog.Highlight></>}
  bullets={bullets}
  pending={pending}
  onShare={share}
  phases={[{ key: "ticketing", steps: result?.steps ?? PENDING_STEPS }]}
  resolved={result !== null}
  succeeded={result?.shared}
  onRetry={share}
  autoClose
  onLinked={() => router.refresh()}
/>`;

function FlowDemo({ fail = false }: { fail?: boolean }) {
  const [open, setOpen] = React.useState(true);
  const [pending, setPending] = React.useState(false);
  const [phases, setPhases] = React.useState<ShareDialogPhase[] | null>(null);
  const [linkedAt, setLinkedAt] = React.useState<string | null>(null);

  function share() {
    setPhases(null);
    setPending(true);
    setTimeout(() => {
      setPending(false);
      setPhases([{ key: "ticketing", steps: fail ? STEPS_FAILED : STEPS_OK }]);
    }, 900);
  }

  function reopen() {
    setPhases(null);
    setLinkedAt(null);
    setOpen(true);
  }

  const progress = pending || phases !== null;
  return (
    <div className="ui:flex ui:flex-col ui:items-center ui:gap-2">
      <Button variant="outline" onClick={reopen}>
        <Button.Text>Compartir con Booking</Button.Text>
      </Button>
      {linkedAt && <span className="ui:text-[12px] ui:text-malbec-muted-text">Vinculado a las {linkedAt}</span>}
      <ShareDialog
        open={open}
        onOpenChange={setOpen}
        from="live"
        to="booking"
        stage={progress ? "progress" : "offer"}
        title={progress ? "Compartiendo con Booking" : "¿Compartir la venta con la agencia?"}
        subtitle={SUBTITLE}
        bullets={BULLETS}
        pending={pending}
        onShare={share}
        phases={phases ?? [{ key: "ticketing", steps: STEPS_OK }]}
        resolved={phases !== null}
        onRetry={share}
        autoClose
        onLinked={() => setLinkedAt(new Date().toLocaleTimeString())}
      />
    </div>
  );
}

/** The whole flow: review, share, the steps revealed one by one, the lockup linking and the card leaving. */
export const Flow: Story = {
  render: () => <FlowDemo />,
  parameters: { docs: { source: { code: FLOW_CODE } } },
};

/** A step failed: the card stays with the explanation, offers to retry and doesn't link. */
export const FailedStep: Story = {
  render: () => <FlowDemo fail />,
  parameters: { docs: { source: { code: FLOW_CODE } } },
};

const PAIRS: Array<[MalbecProduct, MalbecProduct]> = [
  ["live", "artist"],
  ["live", "booking"],
  ["booking", "live"],
  ["artist", "records"],
  ["records", "artist"],
  ["publishing", "artist"],
  ["artist", "publishing"],
  ["records", "publishing"],
];

/**
 * Any product shares with any other: `from` and `to` take the five apps. Records and Publishing use
 * their preset primary as ink and their dark primary as the comet's hue, pending Isa.
 */
export const AllProducts: Story = {
  render: () => (
    <div className="ui:grid ui:grid-cols-2 ui:gap-x-10 ui:gap-y-6">
      {PAIRS.map(([from, to]) => (
        <ProductLockup key={`${from}-${to}`} from={from} to={to} size={46} />
      ))}
    </div>
  ),
  parameters: {
    docs: {
      source: {
        code: `import { ProductLockup } from "@obel-arg/malbec-ui";

<ProductLockup from="live" to="artist" size={46} />
<ProductLockup from="records" to="artist" size={46} />
<ProductLockup from="publishing" to="artist" size={46} />`,
      },
    },
  },
};

function LinkedDemo() {
  const [run, setRun] = React.useState(0);
  return (
    <div className="ui:flex ui:flex-col ui:items-center ui:gap-6">
      <div className="ui:flex ui:flex-col ui:gap-8">
        {(["artist", "booking", "records", "publishing"] as const).map((to) => (
          <ProductLockup key={`${to}-${run}`} from="live" to={to} size={92} state="linked" />
        ))}
      </div>
      <Button variant="outline" onClick={() => setRun((r) => r + 1)}>
        <Button.Text>Repetir</Button.Text>
      </Button>
    </div>
  );
}

/** The link happening: the comet carries the origin's colour to the destination's, the seal lands. */
export const Linked: Story = {
  render: () => <LinkedDemo />,
  parameters: {
    docs: {
      source: {
        code: `import { ProductLockup } from "@obel-arg/malbec-ui";

<ProductLockup from="live" to="artist" state="linked" />`,
      },
    },
  },
};

/** The shop window: the offer that opens the dialog, and the link already made. */
export const ShopWindow: Story = {
  render: () => (
    <div className="ui:grid ui:w-[560px] ui:grid-cols-2 ui:gap-4">
      <ShareShopWindow from="live" to="artist" state="offer" label="Compartir con el management" onClick={() => {}} />
      <ShareShopWindow
        from="live"
        to="booking"
        state="shared"
        label="Compartido con Agencia Norte"
        detail="El 12/12/2026 por Ana Pérez"
        onClick={() => {}}
      />
    </div>
  ),
  parameters: {
    docs: {
      source: {
        code: `import { ShareShopWindow } from "@obel-arg/malbec-ui";

<ShareShopWindow from="live" to="artist" state="offer" label="Compartir con el management" onClick={openShare} />
<ShareShopWindow
  from="live"
  to="booking"
  state="shared"
  label="Compartido con Agencia Norte"
  detail="El 12/12/2026 por Ana Pérez"
  onClick={openShare}
/>`,
      },
    },
  },
};

/**
 * The direction mark (C2): the product's grape, who is on the other side, and ↗ when you shared it or
 * ↙ when it was shared with you. Quiet when the shared data isn't current; say why in the tooltip.
 */
export const Chips: Story = {
  render: () => (
    <div className="ui:flex ui:flex-wrap ui:items-center ui:gap-2">
      <ShareChip
        product="artist"
        direction="sent"
        label="Management Sur"
        tooltip={
          <>
            <span className="ui:block">Compartido con Management Sur · Malbec Artist</span>
            <span className="ui:block ui:opacity-80">Por Ana Pérez el 12/12/2026</span>
          </>
        }
      />
      <ShareChip product="booking" direction="sent" label="Agencia Norte" />
      <ShareChip
        product="booking"
        direction="received"
        label="Booking"
        size="sm"
        tooltip="Agencia Norte te compartió la venta desde Malbec Booking"
      />
      <ShareChip
        product="booking"
        direction="received"
        label="Booking"
        size="sm"
        quiet
        tooltip="La agencia dejó de compartir esta fecha."
      />
      {MALBEC_PRODUCTS.map((product) => (
        <ShareChip key={product} product={product} direction="received" label={product} size="sm" />
      ))}
    </div>
  ),
  parameters: {
    docs: {
      source: {
        code: `import { ShareChip } from "@obel-arg/malbec-ui";

<ShareChip product="artist" direction="sent" label="Management Sur" tooltip="Por Ana Pérez el 12/12/2026" />
<ShareChip product="booking" direction="received" label="Booking" size="sm" tooltip="Agencia Norte te compartió la venta" />
<ShareChip product="booking" direction="received" label="Booking" size="sm" quiet tooltip="La agencia dejó de compartir esta fecha." />`,
      },
    },
  },
};

/** Dark mode: tokens only, but never reviewed on screen (Live shows the card in light). For Isa to look at. */
export const Dark: Story = {
  render: () => (
    <div className="dark ui:rounded-xl ui:bg-background-100 ui:p-8">
      <div className="ui:flex ui:flex-col ui:gap-6">
        <ProductLockup from="live" to="artist" state="settled" />
        <ShareShopWindow from="records" to="artist" state="offer" label="Compartir con el management" onClick={() => {}} />
        <div className="ui:flex ui:gap-2">
          <ShareChip product="booking" direction="received" label="Booking" />
          <ShareChip product="artist" direction="sent" label="Management Sur" />
        </div>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      source: {
        code: `<div className="dark">
  <ProductLockup from="live" to="artist" state="settled" />
</div>`,
      },
    },
  },
};
