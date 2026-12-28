/**
 * Every piece of text a malbec-ui component renders on its own (aria-labels, default
 * placeholders, nav labels). Apps are ES + EN, so none of it is hardcoded: wrap the app in
 * `MalbecLabelsProvider` to pick a locale or override single labels.
 */
export interface MalbecLabels {
  /** Dialog close button. */
  closeDialog: string;
  /** Sheet close button. */
  closeSheet: string;
  /** FloatingBar close button; Combobox toggle while the list is open. */
  close: string;
  /** Combobox toggle while the list is closed. */
  open: string;
  /** Combobox list while results are being fetched. */
  loading: string;
  /** Combobox option that creates the typed text (`onCreate`). */
  createOption: (inputValue: string) => string;
  /** Pagination `<nav>` label. */
  pagination: string;
  previous: string;
  next: string;
  previousPage: string;
  nextPage: string;
  morePages: string;
  /** The "i" next to a field label (`Field.Label info`). */
  moreInfo: string;
  /** Breadcrumb `<nav>` label. */
  breadcrumb: string;
  /** Collapsed breadcrumb items. */
  more: string;
  sidebarNavigation: string;
  toggleSidebar: string;
  /** Sidebar trigger with `collapsible="dock"`, floating panel. */
  pinSidebar: string;
  /** Sidebar trigger with `collapsible="dock"`, pinned panel. */
  unpinSidebar: string;
  selectAllRows: string;
  selectRow: string;
  /** Combobox trigger with nothing selected. */
  selectPlaceholder: string;
  /** Combobox trigger with several values selected. */
  selectedCount: (count: number) => string;
  clearSelection: string;
  remove: string;
  datePlaceholder: string;
  datePreset: string;
  previousMonth: string;
  nextMonth: string;
  month: string;
  year: string;
  previousWeek: string;
  nextWeek: string;
  previousDay: string;
  nextDay: string;
  /** Command.Empty default text, with what was searched. */
  commandNoResults: (search: string) => string;
  /** Between the keys of a shortcut sequence ("G then S"). */
  keysThen: string;
  /** Command.Footer hints. */
  commandNavigate: string;
  commandOpen: string;
  commandClose: string;
  /** Overflow button of a calendar day ("+3"). */
  moreEvents: (count: number) => string;
  inbox: string;
  filterInbox: string;
  moreActions: string;
  unread: string;
  /** Donut slice that folds the long tail beyond the palette. */
  chartOther: string;
  /** DataTable.ColumnsToggle trigger. */
  columns: string;
  /** SortableColumnHeader, column not sorted yet. */
  sortAscending: string;
  /** SortableColumnHeader, column sorted ascending. */
  sortDescending: string;
  /** SortableColumnHeader, column sorted descending. */
  clearSort: string;
  /** NotificationBell aria-label; the dot shows no number, so the count travels here. */
  notifications: (unreadCount: number) => string;
  /** ConfirmDialog buttons and reason field. */
  confirm: string;
  cancel: string;
  confirming: string;
  reason: string;
  reasonRequired: string;
  /** ConfirmDialog `reasonMinLength`: how many characters the reason still needs. */
  reasonTooShort: (missing: number) => string;
  /** StatusIndicator text per state. The colour never travels alone. */
  statusOk: string;
  statusWarn: string;
  statusDown: string;
  statusUnknown: string;
  /** ShareDialog: the offer's buttons and the review checkbox that enables sharing. */
  shareConfirm: string;
  shareLater: string;
  shareReview: string;
  /** ShareDialog: closes once every step went through (failed steps close with `close`). */
  shareDone: string;
  shareRetry: string;
  /** ShareChip: what the arrow says to a screen reader. */
  shareSent: string;
  shareReceived: string;
}

const unreadSuffix = (count: number) => (count > 0 ? ` (${count > 99 ? "99+" : count})` : "");

export type MalbecLocale = "en" | "es";

export const labelsEn: MalbecLabels = {
  closeDialog: "Close dialog",
  closeSheet: "Close sheet",
  close: "Close",
  open: "Open",
  loading: "Loading…",
  createOption: (inputValue) => `Create “${inputValue}”`,
  pagination: "Pagination",
  previous: "Previous",
  next: "Next",
  previousPage: "Go to previous page",
  nextPage: "Go to next page",
  morePages: "More pages",
  moreInfo: "More information",
  breadcrumb: "Breadcrumb",
  more: "More",
  sidebarNavigation: "Navigation menu",
  toggleSidebar: "Toggle sidebar",
  pinSidebar: "Pin sidebar",
  unpinSidebar: "Unpin sidebar",
  selectAllRows: "Select all",
  selectRow: "Select row",
  selectPlaceholder: "Select…",
  selectedCount: (count) => `${count} selected`,
  clearSelection: "Clear selection",
  remove: "Remove",
  datePlaceholder: "Pick a date",
  datePreset: "Date preset",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  month: "Month",
  year: "Year",
  previousWeek: "Previous week",
  nextWeek: "Next week",
  previousDay: "Previous day",
  nextDay: "Next day",
  commandNoResults: (search) => (search ? `No commands match “${search}”.` : "No commands."),
  keysThen: "then",
  commandNavigate: "navigate",
  commandOpen: "open",
  commandClose: "close",
  moreEvents: (count) => `${count} more events`,
  inbox: "Inbox",
  filterInbox: "Filter inbox",
  moreActions: "More actions",
  unread: "Unread",
  chartOther: "Other",
  columns: "Columns",
  sortAscending: "Sort ascending",
  sortDescending: "Sort descending",
  clearSort: "Clear sort",
  notifications: (count) => `Notifications${unreadSuffix(count)}`,
  confirm: "Confirm",
  cancel: "Cancel",
  confirming: "Confirming…",
  reason: "Reason",
  reasonRequired: "Write the reason to continue.",
  reasonTooShort: (n) => `${n} more ${n === 1 ? "character" : "characters"} needed.`,
  statusOk: "Operational",
  statusWarn: "Degraded",
  statusDown: "Down",
  statusUnknown: "No data",
  shareConfirm: "Yes, share",
  shareLater: "Not now",
  shareReview: "I reviewed the data I'm about to share",
  shareDone: "Done",
  shareRetry: "Try again",
  shareSent: "shared by you",
  shareReceived: "shared with you",
};

export const labelsEs: MalbecLabels = {
  closeDialog: "Cerrar diálogo",
  closeSheet: "Cerrar panel",
  close: "Cerrar",
  open: "Abrir",
  loading: "Cargando…",
  createOption: (inputValue) => `Crear “${inputValue}”`,
  pagination: "Paginación",
  previous: "Anterior",
  next: "Siguiente",
  previousPage: "Ir a la página anterior",
  nextPage: "Ir a la página siguiente",
  morePages: "Más páginas",
  moreInfo: "Más información",
  breadcrumb: "Ruta de navegación",
  more: "Más",
  sidebarNavigation: "Menú de navegación",
  toggleSidebar: "Mostrar u ocultar la barra lateral",
  pinSidebar: "Fijar el menú",
  unpinSidebar: "Soltar el menú",
  selectAllRows: "Seleccionar todas",
  selectRow: "Seleccionar fila",
  selectPlaceholder: "Seleccionar…",
  selectedCount: (count) => `${count} seleccionados`,
  clearSelection: "Borrar selección",
  remove: "Quitar",
  datePlaceholder: "Elegí una fecha",
  datePreset: "Rango de fechas",
  previousMonth: "Mes anterior",
  nextMonth: "Mes siguiente",
  month: "Mes",
  year: "Año",
  previousWeek: "Semana anterior",
  nextWeek: "Semana siguiente",
  previousDay: "Día anterior",
  nextDay: "Día siguiente",
  commandNoResults: (search) => (search ? `No hay comandos para «${search}».` : "No hay comandos."),
  keysThen: "luego",
  commandNavigate: "navegar",
  commandOpen: "abrir",
  commandClose: "cerrar",
  moreEvents: (count) => `${count} eventos más`,
  inbox: "Notificaciones",
  filterInbox: "Filtrar notificaciones",
  moreActions: "Más acciones",
  unread: "Sin leer",
  chartOther: "Otros",
  columns: "Columnas",
  sortAscending: "Ordenar ascendente",
  sortDescending: "Ordenar descendente",
  clearSort: "Quitar orden",
  notifications: (count) => `Notificaciones${unreadSuffix(count)}`,
  confirm: "Confirmar",
  cancel: "Cancelar",
  confirming: "Confirmando…",
  reason: "Motivo",
  reasonRequired: "Escribí el motivo para continuar.",
  reasonTooShort: (n) => `${n === 1 ? "Falta 1 carácter" : `Faltan ${n} caracteres`}.`,
  statusOk: "Operativo",
  statusWarn: "Degradado",
  statusDown: "Caído",
  statusUnknown: "Sin datos",
  shareConfirm: "Sí, compartir",
  shareLater: "En otro momento",
  shareReview: "Revisé los datos que voy a compartir",
  shareDone: "Listo",
  shareRetry: "Reintentar",
  shareSent: "compartido por vos",
  shareReceived: "compartido con vos",
};

export const LABELS_BY_LOCALE: Record<MalbecLocale, MalbecLabels> = {
  en: labelsEn,
  es: labelsEs,
};
