# Changelog

All notable changes to Malbec UI are documented here.

## v2.6.0 — 2026-12-31

### Dependencies
- **`@tanstack/react-form` now comes with the library.** It was an optional peer that each app using `malbec-ui/form` had to install; now it is a regular dependency, like `@tanstack/react-table`. Nothing changes on screen or in the API, and forms are still imported from `malbec-ui/form`: an app that doesn't import that subpath doesn't bundle it.
- **`malbec-ui/form` exports what forms need from TanStack**, so no app imports from `@tanstack/react-form`: `revalidateLogic`, `formOptions`, `createFieldMap`, `useStore`, `useFieldContext` and `useFormContext` (for custom fields inside `form.AppField` / `form.AppForm`), and the types `AnyFormApi`, `AnyFieldApi`, `FormOptions`, `FormValidateOrFn`, `FormAsyncValidateOrFn`, `ValidationLogicFn`, `StandardSchemaV1`, `DeepKeys` and `DeepValue`.
- **What to do when upgrading:** an app that installed `@tanstack/react-form` (Artist) can remove it from its `package.json`, and import from `malbec-ui/form` anything it took from there.

## v2.5.1 — 2026-12-30

### Fixes
- **`DatePicker.Trigger`**: with a Spanish `locale`, the chosen date now reads day first: `09/09/2026` instead of `sep 09, 2026`, and `30/11/2026 - 30/12/2026` in a range. Before, only the month name was translated and the order stayed English. **This changes what is seen in Spanish** in every `DatePicker.Trigger` without `children`; there is nothing to do when upgrading. In English, or without `locale`, it looks the same, and `children` still replace the text.

## v2.5.0 — 2026-12-28

The share between products from Malbec Live (UI-16), approved by Isa on 21/12/2026, so every app shares the same way: the offer, the steps one by one and the two products linking. Everything is new: an app that upgrades without touching anything looks the same.

### Components
- **`ShareDialog`**: the share card. `stage="offer"` asks (bullets with their icon, what the destination needs as `children`, the «I reviewed the data» checkbox that enables sharing, «Not now» / «Yes, share»). `stage="progress"` shows the steps in `phases`, all pending until `resolved`, then one by one. When everything went through (or `succeeded`), the lockup links and, with `autoClose`, the card collapses to the hero and calls `onOpenChange(false)` on its own; `onLinked` fires the moment the tick appears, so what's behind the card changes in that same frame. A failed step keeps the card with its message and `onRetry`. It floats without a veil, the rest of the page stays usable, and it doesn't close on an outside click or halfway through the steps. `ShareDialog.Highlight` circles the destination by hand in the subtitle, in the destination's colour.
- **`ShareShopWindow`**: the lockup at 58px with a footer, to open the share (`state="offer"`, with an arrow) or to show it made (`state="shared"`, sealed lockup, a second line for when and who).
- **`ProductLockup`**: two products joined by two orbits; `state="linked"` plays the link, `"settled"` draws it already made. `from` and `to` take `live`, `artist`, `booking`, `records` and `publishing`.
- **`ShareChip`**: the direction mark (C2): the product's grape, who is on the other side, ↗ `sent` or ↙ `received`, the detail in `tooltip`, and `quiet` when the shared data isn't current.
- **`ProductIcon`**: the app icon of each product, in its colour.

Every text comes in by props. The buttons and the checkbox default to new `MalbecLabels` (`shareConfirm`, `shareLater`, `shareReview`, `shareDone`, `shareRetry`, plus `shareSent`/`shareReceived` for the chip's aria-label), in ES and EN.

### Differences from Live
- The hand-drawn circle takes the destination's colour (in Live it was always Artist's green, Booking included).
- The step marks use the status tokens (`malbec-status-ok` / `-down`) instead of Tailwind's emerald and rose.
- While the steps run the button says «Listo», and «Cerrar» only once they finished with a failure.
- Records and Publishing had never been drawn in the lockup: their icon is the one Artist ships, their ink their preset primary, and the comet's hue their dark primary. **Pending Isa's review.**
- Light only, like in Live: dark mode waits for Isa.

### Tokens
- New in `style.css`: `--color-malbec-product-{live,artist,booking,records,publishing}` and their `-hue`, `--color-malbec-share-rail` and `--color-malbec-share-dot`.

**What Live can delete when it upgrades:** `share-artist-overlay.tsx`, `share-artist-header.tsx`, `share-artist-lockup.tsx`, `share-artist-prompt.tsx`, `share-artist-shop-window.tsx`, `share-collapse.tsx`, `share-progress.tsx`, `share-progress-panel.tsx`, `share-review-confirm.tsx`, `hand-circle.tsx`, `share-recipient-chip.tsx`, `booking-received-chip.tsx` and the `app-icon-*-nobg.svg` / `logo-*-grape.svg` assets. `share-invite-fields.tsx`, `share-recipient-chips.tsx` (integration flags) and `use-share-prompt.ts` stay in Live.

## v2.4.1 — 2026-12-16

Brings Salidas a la venta up to date with what Malbec Live shipped after v2.4.0 (UI-15), so an app that uses these pieces still looks the same as Live.

### Components
- **`Tile`**: a long figure no longer shrinks to 13px on a phone; it stays at 15px (17px from `sm`) on one line. The tiles now go side by side in one row instead of two per row (see the pattern).

### Patterns
- **Patterns/Sale launch**: the live tiles go all side by side (Isa's workshop, 15/12, «A»): three with revenue, two without. When three don't fit in the column (a phone, or the side column of a 1280px screen), revenue goes on top at full width and the other two below. It is measured on the column with a container query (`@container` + `@min-[460px]:`). A launch with more than one ticketing platform lists each one in the header with its own state («AllAccess · Minuto a minuto», «Ticketek · Próximo corte 21:05») instead of a single next cut. New stories: two platforms, and one platform behind.
- **Patterns/Sale launch banner**: a launch can have several ticketing platforms: one chip per platform in the main launch, and all of them after the dates in a mini.

## v2.4.0 — 2026-12-15

The pieces of Salidas a la venta from Malbec Live (UI-15), approved by Isa in the 14/12 workshop, so any app that shows a launch, a capacity or a live state looks the same as Live. Everything is new: an app that upgrades without touching anything looks the same.

### Components
- **`DotSpiral`**: the dot spiral. Without `value` it is a loader (fills from the centre, shows the Malbec grape and goes back, in a loop); with `value` it lights that part of `total`, centre outwards, and each increase beats. When the first value arrives with the loader on screen, it settles into it. `tone="dark"` for a dark screen (TV). `onProgress` reports the loader's fill (0 to 1). Size it with `className` (e.g. `ui:size-64`). Still with reduced motion; not drawn off screen.
- **`SlotNumber`**: a number that spins its changed digits like a slot machine and stops them left to right. Pass it already formatted.
- **`RollingDigits`**: each changed digit drops into place, for a countdown clock.
- **`LiveIndicator`**: the Malbec grape in the app's brand colour, beating with a ripple. It replaces the red "live" dot: put it inside a `Badge`, before `Badge.Text`.
- **`Meter`**: a 4px occupancy bar with the % next to it, ink grey and green from 90% (`highlightFrom`). Renders nothing with `value={null}`.
- **`Tile`**: the glass data tile of the live view (figure first, label below, optional `sub`), two per row.
- **`GlowBackdrop`**: the backdrop of the spiral card, a faintly tinted halo that grows with `--fill` plus a paper grain. First child of a `relative isolate` container.

### Patterns
- **Patterns/Sale launch** in Storybook: the sale-launch page of Live (header with its status badge and the main block) in every state: scheduled (card with the spiral as a loader and the countdown), waiting for the first data, live (lit spiral, slot number and tiles), live without revenue permission, no new data, finished, and the whole opening, where the card dissolves into the page.
- **Patterns/Sale launch banner** in Storybook: the banner of the Live home built from these pieces, in every case (one live, two live, live and one today, three live and two today, only one today, opens in days, live without capacity), on desktop and on a phone. It is a composition, not a component: each app brings its data, its copy and which launch is the main one.

### Tokens
- New in `style.css`: `--color-malbec-on-dark`, `--color-malbec-tile`, `--color-malbec-tile-ring` and `--malbec-glow-rgb`.

**What Live can delete when it upgrades:** `sale-launch-spiral.tsx`, `slot-number.tsx` with `slot-reels.ts`, `lib/sale-launches/spiral-model.ts`, `LiveGrape` in `live-header.tsx` (and its `live-blink`/`live-ripple` keyframes), `occupancy-bar.tsx`, `CountdownBackdrop`, `RollingDigits` and the tile classes of `live-kpis.tsx`.

## v2.3.0 — 2026-12-05

Gaps that came up while migrating the Platform console to malbec-ui (UI-14). Everything is additive or opt-in: an app that upgrades without touching anything looks the same. Two small behaviour changes are called out below (reduced motion in `Skeleton` and clearing a controlled `Combobox`).

### Server Components
- **New subpath `@obel-arg/malbec-ui/charts`** with the plain chart values (inks, scales, grid, axis, label and tick values, `DOTTED_CARD_CLASS`/`STYLE`, path helpers). It has no `"use client"`, so a Server Component gets real values. The barrel and `chart-style` re-export the same values, so existing imports keep working. New export: `SERIES_SINGLE_ALPHA`. **What Platform can delete:** the mirror `components/usage/usage-marks.ts` and its test.
- **Compound parts exported by name** for Server Components, which can't read `X.Part` from a client module: `AlertIcon`, `AlertTitle`, `AlertDescription`, `AlertAction`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableSortableHead`, `TableCell`, `TableCaption`, `DataCardFrame`, `DataCardBlock`, `DataCardTitle`. Each one is the same component as the compound member.
- **`tabsListVariants` and `tabsTriggerVariants`** are exported, with a new `link: true` option that paints the active tab on `aria-current="page"`. Use them for nav links that look like tabs, without a `Tabs` root.

### Charts
- **`makeStackedBarShape(keys, key, { cellProps: true })`** passes each `<Cell>`'s `fillOpacity`, `opacity`, `style`, `className` and event handlers to its segment. Without the option the output is the same as before. New type: `StackedBarShapeOptions`.
- **Reference lines and single lines:** `REFERENCE_LINE_PROPS` (a month's median or a target, cold ink, dashed), `REFERENCE_MARK_PROPS` (a lighter per-bucket reference), `REFERENCE_LABEL`, `REFERENCE_CAPTION`, `SINGLE_LINE_PROPS` and `SINGLE_LINE_DOT` (a trend line in the warm data ink). They spread on Recharts' `<ReferenceLine>` / `<Line>` or on plain SVG.

### Components
- **`HoverCard`** (`HoverCard.Trigger`, `HoverCard.Content`): a popover that opens on hover or keyboard focus and admits links. A click pins it and moves focus inside. Same surface as `Popover`; `openDelay` 80ms and `closeDelay` 150ms by default.
- **`Select.Trigger variant="ghost"`** for inline filters: no field box, Button ghost's greys on hover and while open. With a narrow trigger, give `Select.Content` a width (`className="w-auto min-w-48 max-w-none"`).
- **`Alert layout="inline"`** puts the description on the first row, next to the icon and the action, for one-line alerts without a title. Default: `"stacked"`. New type: `AlertLayout`.
- **`Breadcrumb.Page asChild`** renders the current crumb as its child (e.g. the page's `<h1>`), with `aria-current="page"` and the page styles.
- **`Skeleton` stops pulsing for users who prefer reduced motion.** Nobody else sees a difference.

### DataTable
- **`loading` and `skeletonCount`** (default 5): skeleton rows, one per visible column, and `aria-busy` on the table.
- **`getRowProps(row, rowId)`**: attributes for each body row (`data-testid`, `className`, handlers). The table keeps its own state, role and row click. New type: `DataTableRowProps`. Per-column classes already existed as `meta.thClassName` / `meta.tdClassName`.

### Combobox
- **`filterBy="label"`** matches what the user types against the visible label (`itemToStringLabel`) instead of `itemToStringValue`. Default: `"value"`. A custom `filter` still wins.
- **Fix: clearing a controlled single Combobox from outside.** Setting `value` to `null` now empties the input text too. Before, the old label stayed in the input. Apps that remounted the Combobox with a `key` to clear it can drop that.

### Forms (`@obel-arg/malbec-ui/form`)
- **`setServerErrors(form, { form?, fields? })` and `<FormServerError form={form} />`**: errors from the server, for the whole form (shown as a destructive `Alert`) or per field (under the field). They clear on the next change when the form has validators, or by hand with `setServerErrors(form, {})`. New types: `ServerErrors`, `FormServerErrorProps`.

## v2.2.0 — 2026-12-04

New `platform` theme preset for the Malbec Platform staff console, themes can now set the text colour drawn on `primary`, and four components come up from the apps: `Markdown`, `StatusIndicator`, `StatusHistory` and `FactList`. Nothing changes in the other apps' screens: everything is opt-in.

- **`platform` preset** (`@obel-arg/malbec-ui/theme`, `themes.platform`). Same colour as Customer Strategy, chosen with Isa in the UI-13 workshop: `primary` is `#09090B` in light and inverts to `#FAFAFA` in dark, with the light grey family and neutral dark surfaces. Use it with `<MalbecThemeProvider theme={platform}>`.
- **`primary-foreground` in `ThemeConfig`.** Optional token for the text on `primary` (primary button, default badge, `Dialog.Action`, calendar range, avatar group count, toasts). Without it, the text stays `#fafafa` in both modes as before. `platform` sets it to `#09090B` in dark so the text stays readable on the white button.
- `TOKEN_NAMES` and `TOKEN_TO_CSS_VAR` include `primary-foreground`. If your code loops over `TOKEN_NAMES` to read every value of a preset, expect `undefined` for the presets that don't set it.
- **`Markdown`** in a new subpath, `@obel-arg/malbec-ui/markdown`. Live's project-docs renderer, with the suite's type and tokens and no `prose`. `size="sm"` is the message variant from Platform's support desk (13px, headings at body size), and `softBreaks` keeps single line breaks as in a chat. Safe by default: raw HTML shows as text, `javascript:` links are dropped, links open in a new tab, and an embedded image is offered as a link instead of loading it. `react-markdown` (^10.1.0) and `remark-gfm` (^4.0.1) are optional peers: install them only in the app that imports this subpath. **What Live, Artist and Platform can delete:** `markdown-content.tsx`, `markdown-renderer.tsx` and `message-body.tsx` (with `remark-soft-breaks`).
- **`StatusIndicator`, `StatusHistory` and `FactList`**, from the Platform console. The state of a service (icon plus text, never colour alone), its history as a strip of cells, one per period, and label/value pairs. The app decides the state of each period. Colours come from the new `--color-malbec-status-*` tokens: the green, amber and red the Platform console already used, at 55% of their saturation; the texts ("Operativo", "Degradado", "Caído", "Sin datos") are new labels (`statusOk`, `statusWarn`, `statusDown`, `statusUnknown`). New type: `ServiceState`.

## v2.1.1 — 2026-12-03

`CalendarMonth` lets the app decide the order of the events and how each one looks. Nothing changes on screen unless you use the new props.

Released as a patch on purpose: it is additive and opt-in (strictly a minor), and Live needs it right away.

- **`compareEvents` on `CalendarMonth`.** Orders the events inside each day and the shows inside a tour. Pass a comparator `(a, b) => number`, or `false` to keep the order of the `events` array. Without it, events still sort by time and then by title.
- **`icon` on each event.** Replaces the accent dot of the pill. A show inside a tour keeps its rail and shows the icon next to it. An `<svg>` is sized to 12px.
- **`attributes` on each event.** `data-*` attributes for the event's chip, applied in the day cell, in the tour stack, on the tour header and in the "+N" popover. Use them to style or target an event instead of relying on its position.
- **`popoverClassName` on `CalendarMonth`.** Class for the "+N" popover content. The popover renders in a portal, so this is how the calendar's own styles reach it.
- `onSelectEvent` already fired for the events in the "+N" popover. A test now covers it.
- New types: `CalendarMonthEventAttributes`, `CalendarMonthCompareEvents`.

**What Live can delete:** the copy of the comparator in `sortCalendarDayEvents`, and `stampCalendarMonthEventBadges` with its `MutationObserver`. Pass the order, the icon, the attributes and the popover class through props instead, and put the time back after the show title ("Maná - 21:00").

## v2.1.0 — 2026-11-20

Table and DataTable additions that came out of the Live table audit, plus the defaults chosen in the design workshop for fields, the calendar and underline tabs.

**This release changes what you see without a code change.** The fields, the calendar and underline tabs look different by default; the sections marked "Changes on screen" say what changes and which overrides each app can delete. Smaller visible changes: `meta.tdClassName` starts applying, plain popovers animate, and the Inbox tooltip darkens by one step. Everything else is opt-in and no API was removed. Each is described below.

### Changes on screen: fields are drawn by a border
Chosen with Isa in the 2.1 workshop (the look Live already used in its show form).
- **What changes:**
  - `Input`, `Select`, `Combobox`, `DatePicker` and `Textarea` lose the 2px halo and get a 1px border in the new `--color-malbec-field-border` token (`#ebeae8`; in dark mode it follows `background-300`).
  - They grow from 36px to 40px. Buttons stay 36px (every size), so a field and a button side by side no longer share a height: align the row by its centre (`items-center`).
  - The side padding goes from 16px to 12px.
  - `Select` and `DatePicker` take the -0.42px tracking the other fields already had, so the same text reads the same in every field.
  - The Combobox chips box pads 6px on every side, and each chip's remove button goes from 20px to 16px. A row of chips is now 40px like any other field; it used to be 42px.
- **What to delete:**
  - Live: the 1px border on triggers in `layers.css` (`[data-slot="combobox-trigger"]`, `dropdown-menu-trigger`, the Combobox frame).
  - Live: the `.show-form-fields` rules that add a border, turn the halo off and set 40px: the library does all three now.
  - Every app: any CSS that draws a border around these fields.
- **What to check (migration):**
  - **`shadow-none` no longer removes the box.** If a field turned off the halo to look boxless (a search in a side panel, an amount inside a sentence, a cell edited inline), it now shows a border. Use `variant="bare"` instead, or `border-0` when you need to keep the padding. In Live this hit about 10 fields.
  - **Halo recreated by hand.** A field that redrew the old halo with `shadow-[0_0_2px…]` now shows the border and the shadow at once. Delete the shadow.
- **New: `variant="bare"` on `Select.Trigger`, `Textarea` and `DatePicker.Trigger`.** Same as `Input variant="bare"`: no border, background or padding, and the focus ring stays. Use it for fields inside text or a table cell instead of loose `!border-0` overrides. New types: `SelectTriggerVariant`, `TextareaVariant`, `DatePickerTriggerVariant`.

### Changes on screen: calendar frame and greys from tokens
- **What changes in `CalendarMonth`, `CalendarWeek` and `CalendarDay`:**
  - The frame is a `background-300` border with no shadow. It used to be `sidebar-border` plus a 12px shadow.
  - The cold hard-coded greys become warm tokens: `background-100/200/300`, `text-default` and `malbec-ink`.
  - The labels (day names, hours, days outside the month) use the new `malbec-subtle-text` (`#a6a6ad`), the same light grey Live's week view already used. They stay lighter than body muted text.
  - The today circle is `malbec-icon` instead of the brand colour.
  - The month and year selects follow the neutral outline: no brand border, no brand hover.
  - The "now" line uses the `destructive` token, with the same red as before.
  - Day names stay in uppercase.
- **What to delete:** Live's calendar retints in `layers.css`:
  - `.business-calendar-month`: the frame, `[class*=border-sidebar-border]` and the shadow.
  - `.business-calendar-week`: the rules that target `#e0e0e0`, `#f0f0f0`, `#a6a6ad` and `bg-primary`.
- **New tokens:** `--color-malbec-muted-text` (`#8c8c94`) in `style.css`, the same value `tokens.css` already shipped, and `--color-malbec-subtle-text` (`#a6a6ad`) in both `style.css` and `tokens.css`. If you overrode the calendar labels back to `#a6a6ad` after 2.1.0-rc.4, delete that override.

### Changes on screen: underline tabs mark the active tab by opacity
- **What changes:** `Tabs variant="underline"` now renders exactly like `variant="opacity"`: no rail and no indicator, the active tab at 100% and the rest at 40%. The old indicator used the same colour as its rail and barely showed. `underline` stays in `TabsVariant`, so nothing breaks at compile time.
- **What to delete:** Live's `malbecUnderlineTabTriggerClass` and `malbecUnderlineTabsListClass` (`lib/malbec-tabs-classes.ts`). You can also switch to `variant="opacity"`.

### DataTable applies `meta.tdClassName`
- Column `meta.tdClassName` now styles every body cell of that column, the same way `meta.thClassName` styles its header. It was typed but ignored, so a column with `thClassName: "ui:text-right"` showed a right-aligned header over left-aligned values.
- **Check:** if a column already passes `tdClassName`, those classes start applying with this version. Live's shows table passes `"!bg-transparent"` on the selection column; remove it together with `.shows-dashboard-selection-wrap`.

### Sticky selection column (`stickySelectionColumn`)
- With `rowSelection`, `stickySelectionColumn` pins the checkbox column to the left edge while a table wider than its shell scrolls sideways.
- The pinned cell follows the row's hover and selected background with the row's own 150ms transition, so the checkbox cell no longer changes before the rest of the row.
- **What to delete:** hand-made sticky checkbox columns, such as Live's `.shows-dashboard-selection-wrap` and `.venues-dashboard-selection-wrap` (once that table moves to `DataTable`).
- New stacking variables:
  - `--ui-z-sticky-column` (1): pinned body cells.
  - `--ui-z-sticky-corner` (3): the header cell that is pinned both ways.
  - `--ui-z-sticky` moves from 1 to 2, so sticky headers stay above pinned body cells. If your app overrides `--ui-z-sticky`, keep it above `--ui-z-sticky-column`.

### Controlled selection (`selectedRowIds`)
- `selectedRowIds` + `onSelectedRowIdsChange` make the selection controlled, by row id (pass `getRowId`).
- Ids of rows that aren't in `data` stay selected, so a selection can span server-side pages. "Select all" only toggles the rows on screen.
- To clear the selection after an action, pass `[]`.
- **What to delete:** selection resetters, clear tokens and hand-made checkbox columns that keep a selection across pages, such as Live's approvals, accreditations and pending costs.

### Sorting
- New `Table.SortableHead` for tables built with `Table`. It puts `aria-sort` on the `<th>` and names its button after what the click does next, from `MalbecLabelsProvider`. It looks like `SortableColumnHeader` in `DataTable`. The table decides the next sort in `onSort`, so it works with URL or server sorting.
- `SortableColumnHeader` now names its button after TanStack's next sorting order.
- `DataTable` gets `enableSortingRemoval={false}`, for a column that flips between ascending and descending without a third "no sort" click (e.g. a date column).
- **What to delete:** your own sortable headers that put `aria-sort` on an inner element or hard-code their text, such as Live's `SortableHeaderButton`.

### Header pinned to the page scroll (`stickyHeader={{ scrollRoot }}`)
- `Table` and `DataTable` take `stickyHeader={{ scrollRoot }}`. The header stays at the top of the page's scroll container until the table's last row goes by. This also works when the table scrolls sideways, which CSS `position: sticky` can't handle.
- Omit `scrollRoot` to use the nearest ancestor that scrolls, or the window. Pass `null` while the container isn't mounted yet.
- `stickyHeader={true}` is unchanged: the rows scroll inside the table's own shell.
- **What to delete:** Live's `useStickyThead`.

### Popover `surface="plain"` keeps its motion
- **Changes on screen:** `surface="plain"` now keeps the open/close motion and the floating layer (`--ui-z-floating`). Before, it dropped them along with the frame, so plain popovers appeared without animation.
- **What to delete:** CSS that re-adds the popover motion to a plain surface (`.inbox-popover` in Live, Artist and Publishing; the one in Records' `globals.css`) and the `ui:z-100` passed to plain popovers.

### Changes on screen: the over-budget red in `PctBlocks`
- **What changes:** above 100%, `PctBlocks` lights its blocks in the over-budget red approved in the charts spec, `#dc2626`, instead of `destructive` (`#ef4444`). It is a touch darker. `OVER_BUDGET` now points to the new token.
- **New token:** `--color-malbec-over-budget` (`#dc2626`) in `style.css` and `tokens.css`, so app charts use the same red: `bg-malbec-over-budget` / `var(--color-malbec-over-budget)`.
- **What to delete:** Live's override that painted the excess in the badge maroon (`malbec-badge-red-text`).

### ConfirmDialog for every confirmation
- **`size`** (`"sm"` for the compact dialog), passed to the `AlertDialog`.
- **`trigger`**: the element that opens it (`AlertDialog.Trigger asChild`). With it, `open` / `onOpenChange` become optional.
- **`confirmingLabel`**: the confirm text while `onConfirm` runs ("Eliminando…", "Moviendo…"). Defaults to the generic `confirming` label.
- **`onConfirm` can return `false`** to stay open without throwing. Throwing (rejecting) still keeps it open too.
- **`reasonHint`** (help under the reason, linked with `aria-describedby`) and **`reasonProps`** (`maxLength`, `rows`, `autoFocus`… for the reason `Textarea`).
- **`reasonMinLength`**: the shortest reason that confirms. While shorter, a live line under the field says how many characters are missing ("Faltan 4 caracteres."); confirming marks the field invalid with the same text. New label `reasonTooShort(n)`, already translated (ES + EN).
- **`children`**: content between the description and the reason (warnings, what's affected).

### Data card parts and a title aside
- **`DataCard.Frame`, `DataCard.Block`, `DataCard.Title`**: the card's three layers, for panels with the same anatomy and free content (a list, three figures, a small chart). `DataCard` is built from them, so the classes can't drift. Replace any copy of the card's classes with them. The frame keeps the 1.5px ring of the data card (`border-embossed` and `ChartCard` are 1px on purpose). **`asChild`** on `Frame` and `Block` renders them as your element (a link, `section`, `article`, `li`) with the same classes. The child's own `className` is merged like one on the part (`<DataCard.Block asChild><a className="p-0">` drops the padding). `Block` comes with `px-4 py-3`; pass `p-0` for a block with its own layout.
- **`titleAside`** on `DataCard` (`aside` on `DataCard.Title`): goes at the end of the title row and never truncates. For a variation use `<Badge variant="neutral">` (chosen with Isa): a variation is data, not a verdict, so no green or red.

### Smaller additions
- **`PctBlocks over="good"`**: past 100% of a minimum (ROAS ≥ 3x) is a goal beaten, so the blocks stay in the series tone. The default, `"bad"`, keeps the over-budget red. `data-over` still means the red state; `data-exceeded` (`"bad"` / `"good"`) marks past 100% either way.
- **`EmptyState variant="page" divider={false}`**: drops the embossed divider, for an empty state inside a card.
- **`cn`** is exported: it knows the `ui:` prefix, so `cn(TOOLTIP_CARD_CLASS, "min-w-[220px]")` replaces the kit's width without `!`.
- **`BAR_CAP_RADIUS`** (5) is the default of `topCapPath`, and **`rightCapPath`** draws a horizontal bar with the rounded end on the right.
- **Testing `Skeleton`**: find it by `[data-slot="skeleton"]`. Its classes carry the `ui:` prefix, so `.animate-pulse` matches nothing.

### Fixes
- **`NotificationBell` keeps `data-slot="notification-bell"` inside `Popover.Trigger asChild`.** The trigger's own `data-slot` replaced it, so the bell's styles stopped matching.
- **`NotificationBell` doesn't shake when the page loads.** `unreadCount` accepts `undefined` while the count loads; the first number after it is the starting point, not an arrival. Pass `undefined` instead of `0` until the count arrives.

### Sidebar dock driven from code
- **`openOverlay()` / `closeOverlay()` and `overlayOpen` in `useSidebar()`**, or controlled from the provider with `overlayOpen` + `onOverlayOpenChange`: unfolds the `collapsible="dock"` panel floating over the content from code (a walkthrough step). While held, hover, focus and Escape don't fold it. A pinned panel floats too while held and the content gets the rail's space back; `pinned` stays `true`, so it returns to its place on `closeOverlay()`.
- **`offsetVariable`** on `Sidebar.Provider` (e.g. `"--app-sidebar-offset"`): also publishes the space the sidebar takes on `<html>`, for `fixed` elements outside the provider. Rail or panel width depending on pinning, 0 on mobile, negative on the right, removed on unmount. Inside the provider keep using `--sidebar-offset`.
- **`SIDEBAR_WIDTH`** (`16rem`) and **`SIDEBAR_WIDTH_COLLAPSED`** (`4rem`) are exported, so apps don't duplicate them.

### Changes on screen: EmptyState inside frames, dialogs and sheets
- **`inset`** (`row`), **on by default** (chosen with Isa): pads the line to the height of a table row (46px, 16px sides), so a row empty state sitting straight inside a table frame or a tray no longer touches its edge. Inside a `DataTable` cell (`emptyLabel`) nothing changes: the cell keeps its padding and the row adds none. Pass `inset={false}` where something else already pads it, and delete any padding you added around it by hand.
- **`framed`** (`ghost`): draws the Table frame (`background-300`, radius 10) around the placeholder, for when no table surrounds it.
- **`size="sm"`** (`ghost`): 36px placeholder rows instead of 46px, for dialogs and sheets. Combine it with `rows` to make it shorter.
- The `ghost` text now stacks on the rows instead of floating over them, so a short placeholder grows to fit the text and the action. With the defaults nothing changes (still 3 × 46px).

### Embossed line at the head and foot of a block (`tokens.css`)
- `divider-embossed-top`: the same line as `divider-embossed`, without the `:first-child` reset, for a block that opens with the line as its first child.
- `divider-embossed-bottom`: the line that closes a block, drawn as a 2.5px band at its bottom.
- **What to delete:** `.divider-embossed-top` and `.divider-embossed-bottom` in Live's `globals.css`. They are pixel-identical.

### Colours from tokens
- The table header label, every Badge tone and the Inbox hover-action tooltip now read tokens declared once in `styles.css`. They use the same values `tokens.css` ships to the apps.
- The table and the badges are pixel-identical.
- **Changes on screen:** the Inbox tooltip's background goes from `#1a1a1a` to the suite ink, `#1a1a1f`. In dark mode its text now stays light.

## v2.0.0 — 2026-11-11

The library's defaults now match the malbec-ux-ui spec approved by Isa. This release changes what you see without any code change on your side. Each section below says what changes on screen, and which overrides you can delete.

**Migration guide:** [docs/migrating-to-2.0.md](docs/migrating-to-2.0.md) (in Spanish), with the steps per app and which component to use in each case. It ships inside the package too.

### Breaking: modals float without a veil
- **Dialog, Sheet, AlertDialog and Command** render without a veil by default. The overlay element stays, so clicking outside still closes the modal; it is just transparent. The surface lifts off the page on the two-layer shadow `0 24px 70px rgba(0,0,0,.22), 0 8px 20px rgba(0,0,0,.1)`. Side sheets cast that shadow away from their edge.
- `overlay="default"` is now `overlay="veil"`, the 1.x frosted veil (`background-200` at 60% + 3.5px blur, short shadow). Use it only where the design asks for it.
- **What to delete:**
  - `overlay="none"` everywhere. It is the default now.
  - Artist: `floating-dialog-classes`.
  - Publishing: `sheet-no-veil.css`.
  - Live: `modal-classes`, and the ink-at-55% veil in `globals.css:312`, which Isa confirmed against the spec.
- Command: to dim the page behind it, pass `overlayClassName`.
- The overlay element of Dialog, Sheet and AlertDialog now carries `data-overlay="none|veil"`, the same as the content, so CSS can target a variant without `:has()`.

### Breaking: segmented tabs are 40 / 14
- The track is 40px with a 6px radius. The trigger is 14px medium, `px-3 py-1.5`, with a 4px radius; the active tab is `background-100` on a `0 1px 3px rgba(0,0,0,.05)` shadow. Isa confirmed the spec over the 36/13 the apps were using.
- Every tab variant now has a neutral focus ring (`background-300`). The brand-colour ring no longer stays lit on the tab you just clicked.
- **What to delete:**
  - Artist: `segmented-tabs-classes.ts` (36px / 13px).
  - Publishing: `segmented-tabs.ts`, including the `!`.
  - Live: `SEGMENTED_TABS_TRIGGER_CLASS` (`ui:text-sm ui:font-medium`).
  - Records: its `text-xs` trigger.
  - Everywhere: `focus-visible:ring-background-300!` overrides.

### Breaking: chips are 8px and destructive is two-tone
- Every **Badge** goes from a 4px to an 8px radius, the same as `Button` (spec rule 7).
- `variant="destructive"` drops solid red with white text for the spec pair `#dfd0d0` / `#602a2a`, the same as `red`.
- **What to delete:**
  - Publishing: `badge-destructive.css`.
  - Any `rounded-[8px]` you add to a `Badge`.

### Breaking: one destructive red in light and dark
- `--color-destructive` is now `#ef4444` in the light theme too (it was `#dc2626`), the same red the dark theme already used. It shows up in the destructive Button, error text and any `text-destructive` / `bg-destructive` of your own. `--color-destructive-foreground` stays `#fafafa`.
- **Contrast:** `#fafafa` on `#ef4444` is 3.6:1. It meets AA for large text and UI components (3:1) but not for small text (4.5:1); `#dc2626` gave 4.6:1. Keep destructive button labels at the default 14px medium or larger, and don't use `bg-destructive` behind body-size text.
- **What to delete:** any override that set the light-theme destructive to `#ef4444` by hand.

### Breaking: Dialog padding is 24px and the X sits on the title line
- **Dialog** pads its panel 24px instead of 40px, so every dialog is 32px narrower inside and shorter.
- With `showCloseButton`, the X (32px) is centred on the first line of the 28px title and its glyph ends at the content edge. Before, it sat 6px above the title.
- `Dialog.Header` keeps 32px clear on the right when the X is present, so a long title wraps before it instead of running under it.
- **What to check:** dialogs where you compensated the 40px with negative margins or your own padding, and any X you positioned by hand.

### Breaking: brand colour only on the primary CTA
- **Button:** `outline`, `ghost` and `secondary` are always grey: `text-default` text, a `background-300` border on outline, `background-200` hover and a neutral focus ring.
  - There is no brand tone: the 1.x brand text and border on these variants is gone. `tone="neutral"` still compiles but is deprecated and does nothing.
  - `primary` and `destructive` don't change.
  - The component now starts at `md`, the declared default, instead of `lg`. The height is the same.
- **Checkbox, Switch, RadioGroup, Steps:** checked and active states are solid `malbec-icon` (#3f3f46) instead of brand colour (spec rule 2). Unchecked controls have a `background-300` border, and the focus ring is `malbec-icon`.
- **What to delete:**
  - `tone="neutral"` everywhere (Live 2 files, Publishing 7).
  - Artist and Publishing: `no-green-button-classes` and `NEUTRAL_CHECKBOX_CLASS`.
  - Publishing: `button-outline.css` and `button-ghost.css`.
  - Live: `malbecOutlineButtonClass`, `malbecGhostButtonClass` and the `ui:h-9 ui:px-4 ui:text-[12px]` repeated on buttons (that is the default `md`).
- **Check:** an outline or ghost that really needs the brand colour should be the `primary` button instead.

### Breaking: no pure white, no card shadow
- **Popover:** content sits on `background-100` instead of pure white (spec rule 5). Dark mode doesn't change.
- **Card:** no shadow by default; the `background-300` border draws the edge. To bring a shadow back on one card, pass it in `className`.
- **What to delete:**
  - Popover: `bg-background-100` (with or without `!`) on `Popover.Content`. Live has it ~41 times and Artist 9.
  - Card: `shadow-none` (with or without `!`). Publishing has it 13 times and Artist 8.

### Breaking: DataTable looks like Table
- `tableAppearance` now defaults to `"default"`: 10px shell, `background-200` header and 58px rows, the same as `Table`. `tableAppearance="dataGrid"` brings back the dense 6px grid.
- Rows stay on `background-100` instead of pure white. Hover is `background-200` at 50%.
- `rowSelection` now defaults to `false`. Pass `rowSelection` to get the checkbox column; `onRowSelectionChange` only type-checks with it.
- A column with id `artist` no longer gets its own padding.
- **What to delete:**
  - `tableAppearance="default"` and `rowSelection={false}` everywhere (Artist 63, Live 25, Publishing 27).
  - Publishing: the `[&_thead_tr]:bg-background-200` patch (×26).
  - Artist: `[&_tbody_tr]:bg-white` (×7).
- **Check:** tables that use selection now need `rowSelection`. TypeScript flags every `onRowSelectionChange` without it, but a table that selects rows without that callback has to be found by hand.

### Breaking: light first, no black
- **MalbecThemeProvider:** `defaultMode` is now `"light"` instead of `"system"`. A dark OS no longer turns the app dark on first load. Pass `defaultMode="system"` to follow the OS. A mode the user already saved still wins.
- **Foreground:** the light `--color-foreground` is ink `#1a1a1f` instead of `#09090b`, in `styles.css` and in the five presets (spec rule: no black). Dark mode doesn't change.
- **What to delete:**
  - `defaultMode="light"` on the provider.
  - Any override that sets `--color-foreground` to ink, and `text-malbec-ink` used only to avoid `text-foreground`.

### Breaking: grey focus rings
- Every focus ring (Dialog and Sheet close buttons, Pagination, Breadcrumb, Sidebar, Calendar, Combobox, Badge, Toggle, FloatingBar, sortable headers, Inbox…) is now **grey instead of the brand colour**, from a new token `--color-focus`: `#3f3f46` in light, `#a8a29e` in dark so it keeps 3:1 contrast on dark surfaces. Tabs keep their `background-300` ring.
- **What to delete:** `focus-visible:ring-*` overrides that only existed to neutralise the brand ring.

### Breaking: quieter tooltips, Inbox and charts
- **Tooltip:** the light tooltip (the default, for explaining a value) goes from 16px to **13px / 18px** and wraps at **280px**. The dark tooltip doesn't change.
- **Inbox:** brand colour is gone. Tab counts are a grey chip (`background-300` / `malbec-icon`) instead of solid primary. Unread rows lose their `color-mix(primary 5%)` tint; the dot alone marks them. The active tab underline is ink.
- **Charts:** `--chart-1..5` no longer come from primary and accent. They are the warm SERIES_INK greys from the spec (`charts.md`), deepest first, as opaque hex, with a dark-mode equivalent. Charts look the same in every app.
- `styles.css` no longer uses `color-mix()`. `--color-text-default-muted` is the equivalent `rgba`.
- **What to delete:** Tooltip text-size and `max-w` overrides on the light tooltip (Live `text-[12px]` ×51); local chart palettes that only existed to replace the brand-coloured series.

### Breaking: `size="sm"` is no longer a text size
- **Button:** `size="sm"` (10px) now renders as `md` (36px, 12px) and is `@deprecated`. The spec never pairs `sm` with a label. It still type-checks, so nothing breaks at build time.
- New **`size="icon-sm"`**: a 32px square for compact icon-only buttons. The calendar arrows use it.
- **What to do:** replace `size="sm"` with `md` on text buttons (Artist 179, Live 72, Publishing 61) and with `icon-sm` on small icon-only buttons.

### Breaking: no English text built in
- New **`MalbecLabelsProvider`** (`locale="es" | "en"`, plus `labels` to override one at a time) and `useMalbecLabels()`. Every text a component renders on its own reads from it: close buttons, Pagination, Breadcrumb, Sidebar, DataTable selection, Combobox, DatePicker, the calendars and the Inbox. Without a provider, components stay in English. The catalogs are exported as `labelsEn` / `labelsEs`.
- **DataTable `emptyLabel` is required.** The "No results." fallback is gone.
- **What to do:** wrap the app in `<MalbecLabelsProvider locale={locale}>`, pass `emptyLabel` to every `DataTable`, and delete local wrappers that only translated these labels.

### Breaking: the form API moves to `malbec-ui/form`
- `Form`, `useForm`, `withForm`, `withFieldGroup` and their types are imported from **`malbec-ui/form`**. `@tanstack/react-form` is now an optional peer: apps without forms don't need it.
- **What to do:** Artist changes `import { Form, useForm } from "malbec-ui"` to `"malbec-ui/form"` (22 files).

### Breaking: the green preset is `artist`
- The theme preset `management` is renamed **`artist`** (Malbec Artist's palette). The provider's default theme is still Records.

### Breaking: a new Command palette
- **Command** follows version C of the Command workshop: Linear's structure with Resend's keys and footer.
  - The surface is light (`background-100`), 600px wide with a 12px radius and a `background-300` edge. `Command.Dialog` adds the floating shadow.
  - The input has no box and no search glyph: 16px ink text with a rule below.
  - Group headings are 12px muted instead of bold.
  - Rows are 36px with an 8px radius, a muted 16px icon, and the selected row on `background-200`.
- New parts:
  - `Command.Context`: a chip above the input with what the commands act on ("Show · Rosario").
  - `Command.Shortcut keys={["G", "S"]} sequence`: boxed keys with "then" between them.
  - `Command.Footer`: ↑↓ navigate, ↵ open, esc close.
- `Command.Empty` without children says what was searched. All texts come from `MalbecLabelsProvider`.
- **What to do:** drop the `mr-2` wrappers around item icons (the row spaces them) and pass shortcut keys as `keys`.

### Breaking: DataCard is rebuilt to the spec
- **`DataCard`** follows `references/data-card.md`, with three layers:
  - an embossed `background-200` frame (radius 14, 4px band);
  - a `background-100` block with a bevel and the figure (17px semibold, tabular), with an optional `sub` line;
  - the `label` with its icon on the frame below.
- New API: `<DataCard value="US$ 8.802" sub="6 costos" label="Gasto total" icon={<Wallet />} />`.
- `variant="count"` is for short counts: a 28px icon and figure side by side, centred.
- v1's brand band, `accentSide` and the title inside the panel are gone (spec rule 1: brand colour is for the CTA and for state).
- **What to do:** 18 files use v1 (Records 10, Artist 6, Live 1, Publishing 1). Move them to the new props: the old title becomes `label`, the figure becomes `value`. Delete local data-card modules (`data-card-style.ts`, `DATA_CARD_*`, `rail-data-card`). In a strip, use a grid with `items-stretch`: one card per figure, never N figures in one card.

### Page header: a pattern, not a component
- The header chosen in the workshop is documented as a composition of primitives in Storybook → **Patterns/Page header**: an 18px bold ink `h1` with its status `Badge` on the same line, the main `Button` on the right, a 13px muted subtitle, `Tabs.List` attached below, and 8px before the content. Copy that JSX; there is no `PageHeader` export.

### Breaking: unused exports removed
- `statusTone`, `statusVariant`, `priorityVariant`, `STATUS_TONES`, `TONE_VARIANT` and `formatGmtOffsetLabel` are no longer exported. None of the four apps imported them.
- Use `<StatusBadge status="…" />` or `<StatusBadge tone={…} />` for status colours. `PRIORITY_TONE` stays: `<StatusBadge tone={PRIORITY_TONE.Alta} status="Alta" />`.


### Added: components the apps already had
All additive. Each one is the version already approved on screen in an app, adjusted to the spec; you can delete your local copy when you migrate.
- **Charts:** chart primitives from `charts.md`: `CHART_INK` / `SERIES_INK`, the area and territory scales, the dotted `ChartCard`, the sheen (`ChartMarkDefs`, render it once per screen), `CrosshairCursor` and `TOOLTIP_CARD_CLASS`. Plus **`Donut`** (thin ring, total in the centre, long tail folded into "Other") and **`PctBlocks`**. Replaces the local `chart-style` modules (103 consumers).
- **`Notice`** (`tone="info" | "pending"`, the suite's one yellow), **`EmptyState`** in three forms: `row` (one quiet line inside a table, the action as a link; a plain DataTable `emptyLabel` now renders like this), `ghost` (faded placeholder rows with the text and action on top) and `page` (a whole empty screen, left-aligned, actions on the right), **`Skeleton`**, and **`Field.Label info`** (an "i" next to the label that opens the explanation on click, tap or keyboard; Records' InfoPopover).
- **Input `locked`** (+ `lockReason`): a value you can see but not edit, in the same box as the fields next to it, with a lock and the reason in its tooltip. Replaces Records' `LockedField`.
- **`ConfirmDialog`**: async confirm with a pending state, an error message, destructive tone and `requireReason`. `confirmPhrase` (type-to-confirm) is not included: no app has it approved on screen.
- **`NotificationBell`**: the suite's bell (two states, one arrival animation, the unread dot in `--color-malbec-unread`, reduced motion). The floating toast stays in the apps.
- **Sidebar `collapsible="dock"`** on `Sidebar.Provider`: a rail with a panel that floats on hover and pins.
- **DataTable:** `DataTable.Pagination` (client `pageSize`, controlled `pagination`, server `rowCount`), `DataTable.ColumnsToggle`, controlled `sorting` + `manualSorting`, and `toolbar` as a function of the table. `SortableColumnHeader` takes `icon` and `align`.
- **Table:** `stackOnMobile` (each row becomes a card under 640px; desktop unchanged) and `stickyHeader`.
- **Combobox:** `keywords` per item, `filter={null}` + `onInputValueChange` for remote search, `loading`, `onCreate` ("Create “…”" when nothing matches) and `Combobox.List onLoadMore`.
- **CSS (`tokens.css`):** `scroll-hidden` / `scroll-thin`, the suite easings and the `wizard-step` keyframes.

### Fixes: Combobox
- The list takes the width of its anchor, not of the root.
- Chips look disabled with `disabled`, and sit at the start instead of `justify-between`.
- The selected option is marked (`background-200`, medium weight), as in `Select`.
- The wheel scrolls the list inside a modal Dialog or Sheet.
- The open/close chevron reads its label from `MalbecLabelsProvider`.
## v1.16.0 — 2026-11-03

### Added
- **FloatingBar.Trigger:** `tone="destructive"` is for delete and remove actions. The text is `destructive` and stays red on hover. It replaces `className="text-destructive hover:text-destructive"` on the trigger (Artist, ~30 uses). Nothing changes until you use the prop.

## v1.15.0 — 2026-11-02

Opt-in variants for seven primitives. Nothing changes on screen until you use a new prop. Each one replaces a recipe the apps were maintaining by hand.

### Added
- **Button**
  - `tone="neutral"` turns `outline` and `ghost` grey: `text-default` text, a `background-300` border on outline, `background-200` hover, `background-300` active and a `malbec-icon` focus ring. It replaces `no-green-button-classes` (Artist, Publishing), `malbecOutlineButtonClass` / `malbecGhostButtonClass` (Live) and Publishing's `button-outline.css` / `button-ghost.css`.
  - `asChild` renders a `Link` or an `<a>` with the button styles.
  - `buttonVariants` is now exported, for elements that can't use `asChild`.
  - `variant="row"` is a full-width, left-aligned row for lists and popovers.
- **Badge**
  - `variant="neutral"` is the system grey pair `#e4e2df` / `#6b6b7a`. It replaces `!bg-malbec-badge-neutral-*`.
  - `size="xs"` gives a 20px chip with 11px text, for dense tables.
  - Colour tones now paint through `--malbec-badge-bg` / `--malbec-badge-fg`, so you can retune a pair from CSS without `!important`. The values are the same as before.
- **Dialog / Sheet / AlertDialog**
  - `size` sets the width.
    - Dialog: `sm` 448, `md` 560, `lg` 640, `xl` 880. The width is capped at the viewport minus 1rem per side, so you can drop the `w-[min(…)] max-w-none` and `max-w-[…]!` overrides.
    - Sheet: `sm` 448, `md` 576, `lg` 672, `xl` 768.
  - `overlay="none"` removes the veil and floats the surface on the two-layer shadow. The overlay element stays, so clicking outside still closes. It replaces `floating-dialog-classes` (Artist), `modal-classes` (Live) and `sheet-no-veil.css` (Publishing).
  - AlertDialog also gets `overlayClassName`.
  - `Sheet.Body scroll` makes the body scroll while the header and footer stay pinned.
- **FloatingBar:** `placement="bottom"` pins the bar 40px above the bottom of the content area. It stays centred whether the sidebar is expanded, collapsed or on mobile, and sits under modal overlays. It replaces the `fixed bottom-10 left-[calc(50%+var(--sidebar-width…)/2)] z-120 -translate-x-1/2` chain. Keep the bar inside `Sidebar.Provider`.
- **Tooltip:** `variant="dark"` ("la negra") is for icon-only actions: `malbec-ink` background, 13px medium text, no border. It replaces `TOOLTIP_DARK_CLASS` and the `bg-gray-900` copies. The light tooltip stays the default, for explaining a value.
- **Input**
  - `variant="search"` is the spec searchbar: `background-200` fill, with the native clear button hidden. Set the width yourself: `w-full sm:w-[348px]` in a list.
  - `variant="bare"` drops the box for inline editing; you set the type size. The focus outline stays.
- **Tabs:** `variant="opacity"` is for screen-level tabs: no line and no track, the active tab at 100% and the rest at 40%. It replaces the `opacity-tabs-classes` and `plain-tabs` constants.
- **Sidebar:** `Sidebar.Provider` now exposes `--sidebar-offset`, the space the sidebar currently takes from the content area.

### Not in this release
The veil default, the segmented size (40/14 vs 36/13) and "all tooltips dark" are design decisions pending with Isa for 2.0. Nothing here changes a default.

## v1.14.0 — 2026-11-02

### Added
- **`malbec-ui/tokens.css`:** the Malbec system tokens, so apps stop redefining them. Import it after `style.css` in your `globals.css`:
  ```css
  @import "malbec-ui/tokens.css";
  ```
  It gives `text-malbec-ink` (#1a1a1f), `text-malbec-icon` (#3f3f46), `text-malbec-muted-text` (#8c8c94), `text-malbec-table-header` (#6b6b7a) and the badge pairs `bg-malbec-badge-{green,yellow,orange,purple,blue,red,neutral}-bg` / `text-malbec-badge-…-text`.
- **Embossed** utilities from the spec: `border-embossed` (white border + `#f1f0ee` outer ring, no shadow) to close a data surface, and `divider-embossed` (`#eae7e3` top edge + white inset light) between sections. They work with variants (`hover:`, `md:`…). **Live:** your own `.border-embossed` in `globals.css` (`#ddd8d1` border) is unlayered, so it keeps winning until you delete it. The spec version is the one that stays.
- Badge `blue` and `red` match `<Badge variant="blue">` / `variant="red"`. **Artist:** your `blue` (#d4ddef / #2f4a8a) changes to #dce6ec / #2f628a. **Live:** your `red` (#efd4d4 / #8a2f2f) changes to the spec red #dfd0d0 / #602a2a.
- Nothing changes on screen until you import it. Once you do, delete the matching `--color-malbec-*` lines from your own `@theme`; any value you keep in a later `@theme` block still wins. **Artist:** your current ink and muted-text values are off-spec (#18181b and #71717a) and will change to the spec values when you drop them.

## v1.13.3 — 2026-11-02

### Fixes
- **Select:** a long text value now ends in "…" instead of being cut off mid-word. The value slot is `block` + `truncate` when it holds plain text, and keeps its `flex` row when it holds elements (icon + text), so selects with icons look the same as before.
- **Select:** the base value-slot layout now has low specificity, so a plain class such as `[&_[data-slot=select-value]]:flex` overrides it. You can drop `!` overrides you added for this.

## v1.13.2 — 2026-11-02

### Fixes
- **`@obel-arg/malbec-ui/theme` exports again.** In 1.13.1 the `./theme` barrel was published without its exports (ESM and CJS), so `import { MalbecThemeProvider } from "malbec-ui/theme"` failed to bundle with "the module has no exports at all". It now exports `MalbecThemeProvider`, `MalbecThemeContext`, `useTheme`, `TOKEN_NAMES`, `TOKEN_TO_CSS_VAR` and the presets. A post-build check now imports every public entry point before publishing.

### Additions (non-breaking)
- **`DataTable` `onRowClick` receives the event** as an optional third argument: the click, the Enter/Space keydown, or a **middle-click**, which now also triggers it. Use it to open the row elsewhere, for example `event.metaKey || event.ctrlKey || ("button" in event && event.button === 1)`. Two-argument handlers keep working. The event type is exported as `DataTableRowEvent`.

### Tooling
- Dev dependencies patched for 21 advisories (Storybook 10.6.4, Vite 8.3.5, zod 4.6.7, Babel 7.29.7). None were in the published dependencies.
- PRs to `main` are gated on critical/high vulnerabilities (`pnpm audit`).

## v1.13.1 — 2026-11-02

Bug fixes from the UI audit. No API changes. A few styles that were always meant to apply now do, so check the "Visible changes" list.

### Fixes
- **DataTable:** `onRowClick` fires again, both on click and on Enter/Space. Clicks on links, buttons and inputs inside a row are still ignored. Apps can drop row-click workarounds such as Artist's `row-click-table`.
- **Form:** `form-context` and `use-form` are client modules now, so the barrel can be imported from a React Server Component without wrapping the provider.
- **Sidebar:** no more hydration mismatch on mobile viewports. Live can delete `patches/@obel-arg__malbec-ui@1.11.2.patch`.
- **Exports:** `@obel-arg/malbec-ui/theme` (the theme barrel, including `MalbecThemeProvider`) and `@obel-arg/malbec-ui/theme/presets` are public subpaths. This replaces Live's patch.
- **`cn()`:** knows the custom type scale (`text-muted-medium`, `text-small`, `text-xxs`, …). A size class is no longer dropped when a color class follows it.
- **z-index:** overlays, floating surfaces and nested submenus read `--ui-z-overlay` (50), `--ui-z-floating` (100) and `--ui-z-floating-nested` (110). The values are unchanged; override them in your `:root` instead of using `!z-[…]`.

### Visible changes
- **Tabs `segmented`:** the trigger text is 14px, as designed, instead of the inherited 16px. Remove local overrides that forced 14px.
- **DropdownMenu.Item:** no longer applies `justify-between`. `DropdownMenu.Shortcut` stays right-aligned (it uses `ml-auto`). A second child without `ml-auto` now sits next to the label, so drop your `justify-start` overrides.
- **Select:** a long selected value truncates with an ellipsis instead of pushing the chevron out. This is applied from `Select.Trigger`, because Radix ignores `className` on `Select.Value`.
- **35 classes with a misplaced `ui:` prefix now apply:**
  - `DropdownMenu.RadioItem` shows its checked dot.
  - The `Combobox` clear, remove and chip buttons get a hover background and a focus ring.
  - The `Calendar` caption gets a hover background.
  - Charts lose the browser focus outline, axis labels use the muted text token, white strokes on dots and sectors become transparent, and legend and tooltip icons are 10–12px.
  - In dark mode, Select, Popover, DropdownMenu, Table and Calendar use their dark surface tokens.

### Tooling
- Releases ship inside the change PR: bump `package.json`, add a CHANGELOG entry, and merge (see README → Releasing).
- pnpm 11 with a 7-day release quarantine, Vitest, and CI on every PR (build, lint, tests, release check).
- README: install docs use `${NODE_AUTH_TOKEN}` in `~/.npmrc` and a pinned pnpm install.

## v1.13.0 — 2026-10-28

- minor(badge): StatusBadge accepts an explicit tone

## v1.12.0 — 2026-10-28

- docs(badge): default status arg so StatusBadge stories type-check
- docs(badge): add StatusBadge Storybook story
- minor(badge): add canonical status→tone map and StatusBadge

## v1.11.2 — 2026-08-07

- patch(date-picker): close the popover once a selection is complete
- patch(date-picker): derive date defaults from today, not fixed dates
- patch(calendar): bound year-dropdown navigation around today
- docs(stories): show real usage in Storybook code panels

## v1.11.1 — 2026-07-16

- patch(calendar): add show padding days (`daysBefore` / `daysAfter`) — reserved travel / rest days around a show, drawn as a thin accent base line butted against the show chip in the month view, and beside the show at its own time level in the day/week time grid

## v1.11.0 — 2026-07-16

- minor(calendar): group shows under their tour via `parentId` — a tinted container spanning the tour's dates in the month view, and shared tour color + accent rail in the day/week time grid
- minor(calendar): add unconfirmed/tentative event state (`confirmed: false`) rendered as a fill-less, dashed-outline chip for shows and tours

## v1.10.0 — 2026-06-17

- patch(ci): split release workflow into release-PR + publish stages
- minor(inbox): add Inbox compound component matching Figma notification surface
- minor(calendar): support multi-day and all-day events across month/week/day views
- chore(package.json): make public

## v1.9.0 — 2026-05-18

- minor(file-dropzone): add FileDropzone component with disabled and invalid states
- minor(textarea): add Textarea component mirroring Input surface tokens
- patch(form-controls): soften focus ring to 1px background-300, persist on popover open, unify invalid outline to 1px

## v1.8.5 — 2026-05-14

- patch(floating-bar): tweak border tone, bump count/trigger text to 13px, and icon to 14px

## v1.8.4 — 2026-05-12

- patch(form): destructure useForm export and add array-field story with zod 0-100 validation

## v1.8.3 — 2026-05-12

- patch(combobox): open popover when clicking anywhere on trigger row

## v1.8.2 — 2026-05-12

- patch(date-picker): set content background to background-100
- patch(combobox): make chevron button toggle popover open state

## v1.8.1 — 2026-05-11

- patch(theming): use theme tokens for badge fg/accent vars, calendar borders, and timegrid grid lines

## v1.8.0 — 2026-05-11

- minor(floating-bar): add FloatingBar component with animated open/close

## v1.7.7 — 2026-05-11

- patch(data-card): switch accent to stripe wrapper + inner panel, add panelClassName and UpcomingShow story

## v1.7.6 — 2026-05-11

- patch(avatar): export AvatarGroupCount and attach as AvatarGroup.Count

## v1.7.5 — 2026-05-11

- patch(avatar): export AvatarGroup from package entry

## v1.7.4 — 2026-05-08

- patch(combobox): reflect aria-invalid via :has() so Field auto-propagation styles the trigger

## v1.7.3 — 2026-05-08

- patch(forms): tighten invalid outline offset and suppress focus ring when invalid

## v1.7.2 — 2026-05-08

- patch(types): expose component prop types and add invalid-by-default form story

## v1.7.1 — 2026-05-08

- patch(theme): render theme tokens and dark class server-side

## v1.7.0 — 2026-05-08

- minor(form): add Form and Field with TanStack Form integration

## v1.6.0 — 2026-05-07

- minor(ci): enforce commit format and auto-publish

## v1.5.1 — 2026-05-07

- fix(storybook): render version in changelog header

## v1.5.0 — 2026-05-07

- feat(storybook,forms): surface version + changelog and unify invalid outline

## v1.4.9 — 2026-05-07

- refactor(input): update focus styles to use :focus-within for better accessibility

## v1.4.8 — 2026-05-07

- refactor(input): change wrapper from div to label for better semantics

## v1.4.7 — 2026-05-07

- refactor(input): use outline instead of ring for focus indicator

## v1.4.6 — 2026-05-06

- feat(input,combobox): add Input.Icon slots and align Combobox trigger with Input
- feat(badge,calendar): align Badge variants and Calendar today indicator with Figma

## v1.4.5 — 2026-05-05

- Refactor Calendar components: update focus styles for better accessibility, implement mouse down event handling to prevent default actions on non-selectable areas, and add onSelectDay logging for debugging in CalendarDay and CalendarWeek stories.
- Enhance Calendar components: add slot selection functionality by mapping vertical grid clicks to time slots, update onSelectDay prop to include time and date, and introduce utility functions for formatting slot times.
- Update z-index values for UI components: change z-index from 50 to 100 for Combobox, DropdownMenu, Popover, Select, and Tooltip to ensure proper layering above modal overlays.

## v1.4.4 — 2026-05-05

- Update DataTable component: add custom class to Table.Body for improved row styling and hover effects.

## v1.4.3 — 2026-05-05

- Enhance DataTable component: add onRowClick prop for row interaction, refactor row selection handling, and introduce utility function to ignore interactions on specific elements.

## v1.4.2 — 2026-05-05

- Update Dialog component styles and stories: increase padding in dialog content, add Steps component to EditProfile story, and adjust DialogFooter layout with a Cancel button.

## v1.4.1 — 2026-05-05

- Refactor Calendar components: enhance CalendarMonthToolbar with consistent styling, add week navigation to CalendarWeek, and streamline CalendarTimeGrid stories by removing unused icons and improving event handling.

## v1.4.0 — 2026-05-01

- Add DataCard component: create DataCard, its variants, and stories for flexible layout and accent customization

## v1.3.2 — 2026-04-30

_No user-facing changes._

## v1.3.1 — 2026-04-29

- Enhance CalendarMonth component: add navigation buttons for previous and next months, improve layout with grid styling, and update select variants for better visual consistency.

## v1.3.0 — 2026-04-29

- Update Button component styles and props: change default size to 'lg', enhance primary variant with font weight, and simplify Button stories by removing size prop.
- Enhance Calendar components: add CalendarWeek and CalendarDay exports, introduce CalendarTimeGrid utilities and types, and implement CalendarTimeGrid layout components for improved event management.

## v1.2.3 — 2026-04-29

- Add tooltip support to Sidebar components for improved accessibility
- Refactor RadioGroup styles: update radio item background and indicator handling. Remove unused dot variant and adjust checked state styling for improved visual consistency.

## v1.2.2 — 2026-04-28

- Remove shadow styles from DatePicker, Command, and Combobox variants for a cleaner design.

## v1.2.1 — 2026-04-28

- Remove shadow styles from select trigger and content variants for a cleaner design.

## v1.2.0 — 2026-04-28

- Enhance Tabs component with underline variant support and update README for installation instructions. Add new stories for underline navigation and disabled states.
- Added new codeoners
- Add cursor pointer styles to various components for improved user interaction

## v1.1.9 — 2026-04-27

_No user-facing changes._

## v1.1.8 — 2026-04-27

- Refactor SidebarMenuSub component to use a <ul> element for better semantic structure and update sidebarMenuSubRailVariants to include additional utility classes for improved styling.

## v1.1.7 — 2026-04-27

- Enhance Storybook documentation by adding code examples for various components, including Alert, AlertDialog, Avatar, Badge, Calendar, and more. Introduce SortableColumnHeader export in DataTable for improved usability.

## v1.1.6 — 2026-04-27

- Update padding in cardRootVariants from 10 to 6 for improved layout consistency.

## v1.1.5 — 2026-04-26

- Refactor Dialog and Sheet components to ensure unique function identities for Root, Trigger, and Portal. This prevents aliasing issues with Radix components, enhancing modular integrity.

## v1.1.4 — 2026-04-26

- Refactor dialog and sheet components to utilize new animation keyframes and improve motion handling. Remove deprecated dialog motion styles and replace with Tailwind utilities for overlay and content animations. Update imports to use SheetPrimitive for sheet components.

## v1.1.3 — 2026-04-26

- Add rollup-plugin-preserve-directives to package.json and update Vite configuration to utilize it for preserving client/server directives in modules. Mark multiple components as client components by adding "use client" directive.

## v1.1.2 — 2026-04-26

- Refactor package.json and pnpm-lock.yaml to reorganize dependencies and devDependencies; add new packages for enhanced functionality and update Vite configuration to improve module resolution and external dependency handling.

## v1.1.1 — 2026-04-26

- Update Vite configuration to preserve module structure and set root for module output.
- Add CalendarMonth component with variants and Storybook stories; update main exports in `lib/main.ts`, introduce new badge variants in `lib/Badge`, and enhance styling for categorical badges.

## v1.1.0 — 2026-04-25

- Remove custom icons path from TypeScript configurations and Vite build settings to streamline exports and improve clarity.
- Refactor package exports and add custom icons; update package.json to include new icons path, add lucide-react dependency, and enhance README with import instructions for custom icons. Update TypeScript configurations and Vite build settings for improved icon handling.
- Update README.md to clarify npm installation instructions for @obel-arg/malbec-ui, specifying the need for a read-only Personal Access Token for GitHub Packages.
- Enhance Sidebar component with collapsed state support; add new constants for collapsed width, update variants for responsive behavior, and improve Storybook demo with collapse instructions.

## v1.0.0 — 2026-04-24

- Add DataTable component with variants and Storybook stories; update main exports in `lib/main.ts`, enhance styles in `lib/styles.css`, and include new dependencies in `package.json` and `pnpm-lock.yaml` for improved table functionality.
- Add DataTable component with variants and Storybook stories; update main exports in `lib/main.ts`, enhance styles in `lib/styles.css`, and include new dependencies in `package.json` and `pnpm-lock.yaml` for improved table functionality.
- Add Chart component with variants and Storybook stories; update main exports in `lib/main.ts`, enhance styles in `lib/styles.css`, and include new dependencies in `package.json` and `pnpm-lock.yaml` for improved charting functionality.
- Add Card and Steps components with variants and Storybook stories; update main exports in `lib/main.ts` for enhanced UI functionality.
- Add Tooltip component with variants and Storybook stories; update main exports in `lib/main.ts` to include Tooltip for enhanced UI functionality.
- Add Tabs, Toggle, and ToggleGroup components with variants and Storybook stories; update main exports in `lib/main.ts`, and include new dependencies in `package.json` and `pnpm-lock.yaml` for enhanced UI functionality.
- Update Vite configuration to exclude Storybook stories from TypeScript declaration generation, preventing TS4023 errors related to unexported types.

## v0.0.7 — 2026-04-24

- Add Switch component with variants and Storybook stories; update main exports in `lib/main.ts`, and include new dependencies in `package.json` and `pnpm-lock.yaml` for enhanced toggle functionality.
- Add Sonner component with variants and Storybook stories; update main exports in `lib/main.ts`, enhance styles for toast notifications in `lib/styles.css`, and include new dependencies in `package.json` and `pnpm-lock.yaml` for improved notification functionality.
- Add Sidebar component with variants and Storybook stories; update main exports in `lib/main.ts`, enhance styles for improved usability, and include new dependencies in `package.json` and `pnpm-lock.yaml` for collapsible functionality.
- Add Sheet component with variants and Storybook stories; update main exports in `lib/main.ts` and enhance styles for improved animations and usability.
- Add RadioGroup component with variants and Storybook stories; update main exports in `lib/main.ts` and include new dependencies in `package.json` and `pnpm-lock.yaml` for enhanced form functionality.
- Add Pagination component with variants and Storybook stories; update main exports in `lib/main.ts` to include Pagination for enhanced navigation functionality.
- Add InputOtp component with variants and Storybook stories; update main exports in `lib/main.ts`, and include new dependencies in `package.json` and `pnpm-lock.yaml` for enhanced OTP input functionality.
- Add Input and Label components with variants and Storybook stories; update main exports in `lib/main.ts` and include new dependencies in `package.json` and `pnpm-lock.yaml` for enhanced form functionality.
- Add ChevronDownIcon component and Dropdown functionality to Calendar; enhance DatePicker with locale support for better internationalization. Update styles and props for improved usability.
- Add DropdownMenu component with variants and Storybook stories; update package.json and pnpm-lock.yaml to include new dependencies.
- Implement dialog component with animations and styles; integrate into Command component for enhanced user experience. Update dialog variants and styles for improved accessibility and visual consistency.

## v0.0.6 — 2026-04-23

- Enhance component library with new Calendar and DatePicker components, including variants and Storybook stories. Update main exports in `lib/main.ts` and add necessary dependencies in `package.json` and `pnpm-lock.yaml` for improved functionality and accessibility.

## v0.0.5 — 2026-04-22

- Refactor main exports to streamline component accessibility; removed unused exports and retained essential components including Button, Alert, AlertDialog, Avatar, Spinner, Breadcrumb, Checkbox, Combobox, and Command.
- Add Command component with variants and Storybook stories; update main exports and include new dependencies in package.json and pnpm-lock.yaml.
- Add Combobox component with variants and Storybook stories; update main exports and include new dependencies in package.json and pnpm-lock.yaml.
- Add Checkbox component with variants and Storybook stories; update package.json and pnpm-lock.yaml to include new dependencies.

## v0.0.4 — 2026-04-22

- Add @storybook/addon-docs to package.json and pnpm-lock.yaml; update Storybook configuration to include the addon for enhanced documentation support.
- Add Breadcrumb component with subcomponents and variants; include associated Storybook stories and update main exports. Enhance Badge component with new Icon and Text subcomponents, and update Badge stories to reflect the new structure.
- Add Badge component with variants and associated Storybook stories; update main exports and package dependencies in package.json and pnpm-lock.yaml.
- Add Avatar component with subcomponents and variants; update main exports and introduce avatar-variants utility. Add Storybook stories for Avatar configurations and update package.json and pnpm-lock.yaml with new dependencies.
- Add AlertDialog component with subcomponents and variants; update main exports and introduce alert-dialog-variants utility. Add Storybook stories for various AlertDialog configurations.
- Implement Alert component with subcomponents and variants; update Button exports and add new alert-variants utility. Modify Storybook preview for improved styling consistency.
- Add Button component with variants and loading state support; introduce Spinner component and utility for class name merging. Update package.json and pnpm-lock.yaml with new dependencies.
- Refactor Storybook preview configuration by replacing preview.ts with preview.tsx, enhancing theming support with MalbecThemeProvider and theme presets. Introduce fontsource declaration for Inter variable font and update styles to apply new font family. Add Button component stories for better documentation and testing.
- Update ESLint configuration to ignore Storybook static files, enhance package.json with new CSS and Storybook dependencies, and implement theme context and provider for improved theming support. Refactor Button component for better styling and add new theme presets and tokens for consistent design.
- Enhance project setup with Storybook integration and Tailwind CSS support. Updated .gitignore to exclude Storybook logs, modified eslint configuration to include Storybook plugin, and added Storybook configuration files. Updated package.json and pnpm-lock.yaml to include Storybook dependencies and scripts for development and building. Introduced Tailwind CSS styles and updated main.ts to import styles.

## v0.0.3 — 2026-04-22

- Update TypeScript definitions path in package.json and disable rollupTypes in vite.config.ts to fix consumer imports.

## v0.0.2 — 2026-04-22

- Update package.json to include pnpm as package manager and add TypeScript definitions. Modify GitHub Actions workflow to use pnpm for dependency installation, building, and publishing.
- Refactor package structure and add GitHub Actions for publishing. Updated package name to @obel-arg/malbec-ui, added .npmrc for GitHub Packages, and enhanced README with installation and publishing instructions. Included vite-plugin-dts for TypeScript definitions and configured GitHub Actions workflow for automated version bumping and publishing.
- init

