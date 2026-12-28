import "@fontsource-variable/inter";
import "./styles.css";

export { MalbecThemeProvider, useTheme } from "./theme";
export * as themes from "./theme/presets";
export { MalbecLabelsProvider, useMalbecLabels } from "./i18n/MalbecLabelsProvider";
export type { MalbecLabelsProviderProps } from "./i18n/MalbecLabelsProvider";
export { labelsEn, labelsEs } from "./i18n/labels";
export type { MalbecLabels, MalbecLocale } from "./i18n/labels";

export { Spinner } from "./Spinner/Spinner";
export { Button } from "./Button/Button";
/** Button classes for elements that can't be a <Button> (e.g. a framework Link without asChild). */
export { buttonVariants } from "./Button/button-variants";
export { Alert, AlertAction, AlertDescription, AlertIcon, AlertTitle } from "./Alert/Alert";
export { AlertDialog } from "./AlertDialog/AlertDialog";
export { Avatar, AvatarGroup, AvatarGroupCount } from "./Avatar/Avatar";
export { Badge } from "./Badge/Badge";
export { StatusBadge } from "./Badge/StatusBadge";
export { PRIORITY_TONE } from "./Badge/status-tone";
export {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./Breadcrumb/Breadcrumb";
export { Checkbox } from "./Checkbox/Checkbox";
export { Combobox } from "./Combobox/Combobox";
export { Command } from "./Command/Command";
export { Calendar } from "./Calendar/Calendar";
export { CalendarMonth } from "./CalendarMonth/CalendarMonth";
export { CalendarWeek } from "./CalendarTimeGrid/CalendarWeek";
export { CalendarDay } from "./CalendarTimeGrid/CalendarDay";
export type { CalendarTimeGridEvent } from "./CalendarTimeGrid/calendar-timegrid-types";
export type { CalendarWeekProps } from "./CalendarTimeGrid/CalendarWeek";
export type { CalendarDayProps } from "./CalendarTimeGrid/CalendarDay";
export { DatePicker } from "./DatePicker/DatePicker";
export { Inbox } from "./Inbox/Inbox";
export { Input } from "./Input/Input";
export { InputOtp } from "./InputOtp/InputOtp";
export { Label } from "./Label/Label";
export { Popover } from "./Popover/Popover";
export { HoverCard } from "./HoverCard/HoverCard";
export { Select } from "./Select/Select";
export { Dialog } from "./Dialog/Dialog";
export { Sheet } from "./Sheet/Sheet";
export { Sidebar, useSidebar } from "./Sidebar/Sidebar";
/** Class merge that knows the `ui:` prefix: an app class wins over the kit's `ui:` class it overrides. */
export { cn } from "./utils/cn";
export { SIDEBAR_WIDTH, SIDEBAR_WIDTH_COLLAPSED } from "./Sidebar/sidebar-constants";
export { DropdownMenu } from "./DropdownMenu/DropdownMenu";
export { Field } from "./Field/Field";
export { FileDropzone } from "./FileDropzone/FileDropzone";
export { FloatingBar } from "./FloatingBar/FloatingBar";
export type {
  FloatingBarProps,
  FloatingBarPlacement,
  FloatingBarTriggerTone,
} from "./FloatingBar/FloatingBar";
export { Pagination } from "./Pagination/Pagination";
export { RadioGroup } from "./RadioGroup/RadioGroup";
export { Sonner } from "./Sonner/Sonner";
export { Switch } from "./Switch/Switch";
export { Toggle } from "./Toggle/Toggle";
export { ToggleGroup } from "./ToggleGroup/ToggleGroup";
export { Tabs } from "./Tabs/Tabs";
// Tab look for nav links without a Tabs root (plain cva, usable from a Server Component).
export { tabsListVariants, tabsTriggerVariants } from "./Tabs/tabs-variants";
export { Textarea } from "./Textarea/Textarea";
export { Tooltip } from "./Tooltip/Tooltip";
export { Card } from "./Card/Card";
export { Chart } from "./Chart/Chart";
export { DataTable } from "./DataTable/DataTable";
export { SortableColumnHeader } from "./DataTable/sortable-column-header";
export { Steps } from "./Steps/Steps";
export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableSortableHead,
} from "./Table/Table";
// Round B: surfaces
export { Notice } from "./Notice/Notice";
export { DataCard, DataCardBlock, DataCardFrame, DataCardTitle } from "./DataCard/DataCard";
export { EmptyState } from "./EmptyState/EmptyState";
export { Skeleton } from "./Skeleton/Skeleton";

// Round B: charts
// Chart primitives of malbec-ux-ui (charts.md): inks, scales, dot-field card, sheen, grid, crosshair.
// Plain values come from `chart-tokens` (no "use client"), so a Server Component importing them
// from the barrel gets values, not client references. React parts come from `chart-style`.
export * from "./charts/chart-tokens";
export {
  ChartCard,
  ChartMarkDefs,
  CrosshairCursor,
  DottedGridLine,
  makeDottedAxisTick,
  makeStackedBarShape,
} from "./charts/chart-style";
export type { ChartCardProps, StackedBarShapeOptions } from "./charts/chart-style";
export { Donut, foldDonutData } from "./charts/Donut";
export type { DonutDatum, DonutProps } from "./charts/Donut";
export { PctBlocks, pctBlocksFilled } from "./charts/PctBlocks";

// Service status (from Malbec Platform)
export { StatusIndicator } from "./Status/StatusIndicator";
export type { StatusIndicatorProps } from "./Status/StatusIndicator";
export { StatusHistory } from "./Status/StatusHistory";
export type { StatusHistoryPoint, StatusHistoryProps } from "./Status/StatusHistory";
export { FactList } from "./Status/FactList";
export type { Fact, FactListProps } from "./Status/FactList";
export type { ServiceState } from "./Status/status-variants";
export type { PctBlocksProps } from "./charts/PctBlocks";

// Share between products (UI-16, ported from Malbec Live)
export { ShareDialog, SHARE_LINKED_HOLD_MS, SHARE_STEP_REVEAL_MS } from "./Share/ShareDialog";
export type {
  ShareDialogBullet,
  ShareDialogPhase,
  ShareDialogProps,
  ShareDialogStep,
  ShareStepStatus,
} from "./Share/ShareDialog";
export { ShareShopWindow } from "./Share/ShareShopWindow";
export type { ShareShopWindowProps } from "./Share/ShareShopWindow";
export { ShareChip } from "./Share/ShareChip";
export type { ShareChipProps } from "./Share/ShareChip";
export { ProductLockup, LOCKUP_LINKED_MS, LOCKUP_TICK_MS } from "./Share/ProductLockup";
export type { ProductLockupProps, ProductLockupState } from "./Share/ProductLockup";
export { ProductIcon } from "./Share/ProductIcon";
export type { ProductIconProps } from "./Share/ProductIcon";
export { MALBEC_PRODUCTS, PRODUCT_NAMES } from "./Share/products";
export type { MalbecProduct } from "./Share/products";

// Round B: shell
export { NotificationBell } from "./NotificationBell/NotificationBell";
export { ConfirmDialog } from "./ConfirmDialog/ConfirmDialog";

export type { MalbecThemeProviderProps } from "./theme";
export type {
  AlertLayout,
  AlertProps,
  AlertIconProps,
  AlertTitleProps,
  AlertDescriptionProps,
  AlertActionProps,
} from "./Alert/Alert";
export type {
  AlertDialogOverlayProps,
  AlertDialogContentProps,
  AlertDialogHeaderProps,
  AlertDialogFooterProps,
  AlertDialogMediaProps,
  AlertDialogTitleProps,
  AlertDialogDescriptionProps,
  AlertDialogActionProps,
  AlertDialogCancelProps,
} from "./AlertDialog/AlertDialog";
export type {
  AvatarProps,
  AvatarImageProps,
  AvatarFallbackProps,
  AvatarBadgeProps,
  AvatarGroupProps,
  AvatarGroupCountProps,
} from "./Avatar/Avatar";
export type {
  BadgeProps,
  BadgeSize,
  BadgeVariant,
  BadgeIconProps,
  BadgeTextProps,
} from "./Badge/Badge";
export type { StatusBadgeProps } from "./Badge/StatusBadge";
export type { StatusTone, Priority } from "./Badge/status-tone";
export type {
  BreadcrumbProps,
  BreadcrumbListProps,
  BreadcrumbItemProps,
  BreadcrumbLinkProps,
  BreadcrumbPageProps,
  BreadcrumbSeparatorProps,
  BreadcrumbEllipsisProps,
} from "./Breadcrumb/Breadcrumb";
export type {
  ButtonProps,
  ButtonIconProps,
  ButtonTextProps,
  ButtonSpinnerProps,
  ButtonSize,
  ButtonTone,
  ButtonVariant,
} from "./Button/Button";
export type {
  CalendarProps,
  CalendarDayButtonProps,
} from "./Calendar/Calendar";
export type {
  CalendarMonthProps,
  CalendarMonthHeaderProps,
  CalendarMonthBodyProps,
  CalendarMonthWeekProps,
  CalendarMonthDayProps,
  CalendarMonthEventBlockProps,
  CalendarMonthEvent,
  CalendarMonthEventColor,
  CalendarMonthEventAttributes,
  CalendarMonthCompareEvents,
} from "./CalendarMonth/CalendarMonth";
export type { CalendarTimeGridEventBlockProps } from "./CalendarTimeGrid/CalendarTimeGridEventBlock";
export type {
  CardProps,
  CardHeaderProps,
  CardTitleProps,
  CardDescriptionProps,
  CardActionProps,
  CardContentProps,
  CardFooterProps,
} from "./Card/Card";
export type {
  ChartContainerProps,
  ChartTooltipContentProps,
  ChartLegendContentProps,
} from "./Chart/Chart";
export type {
  CheckboxProps,
  CheckboxIndicatorProps,
} from "./Checkbox/Checkbox";
export type {
  ComboboxProps,
  ComboboxInputProps,
  ComboboxTriggerProps,
  ComboboxContentProps,
  ComboboxListProps,
  ComboboxItemProps,
  ComboboxEmptyProps,
  ComboboxSeparatorProps,
  ComboboxGroupProps,
  ComboboxLabelProps,
  ComboboxCollectionProps,
  ComboboxChipsProps,
  ComboboxValueProps,
  ComboboxChipProps,
  ComboboxChipsInputProps,
} from "./Combobox/Combobox";
export type {
  CommandProps,
  CommandInputProps,
  CommandListProps,
  CommandEmptyProps,
  CommandGroupProps,
  CommandItemProps,
  CommandSeparatorProps,
  CommandShortcutProps,
  CommandContextProps,
  CommandFooterProps,
  CommandLoadingProps,
  CommandDialogProps,
} from "./Command/Command";
export type {
  DataTableProps,
  DataTableRenderFooterContext,
  DataTableRowEvent,
  DataTableRowProps,
} from "./DataTable/DataTable";
export type {
  DatePickerProps,
  DatePickerTriggerProps,
  DatePickerTriggerVariant,
  DatePickerContentProps,
  DatePickerPresetProps,
  DatePickerCalendarProps,
} from "./DatePicker/DatePicker";
export type {
  DialogProps,
  DialogOverlayProps,
  DialogContentProps,
  DialogSize,
  OverlayVeil,
  DialogHeaderProps,
  DialogFooterProps,
  DialogActionProps,
  DialogTitleProps,
  DialogDescriptionProps,
  DialogCloseProps,
  DialogBodyProps,
  DialogInlineFieldProps,
  DialogInlineLabelProps,
  DialogInlineInputProps,
  DialogCloseIconProps,
} from "./Dialog/Dialog";
export type {
  FieldProps,
  FieldLabelProps,
  FieldDescriptionProps,
  FieldErrorProps,
  FieldGroupProps,
  FieldSetProps,
  FieldLegendProps,
} from "./Field/Field";
export type {
  InboxProps,
  InboxFilterItem,
  InboxMoreActionItem,
  InboxTabsProps,
  InboxTabProps,
  InboxListProps,
  InboxItemProps,
  InboxItemAvatarProps,
  InboxItemContentProps,
  InboxItemTitleProps,
  InboxItemBodyProps,
  InboxItemActionsProps,
  InboxItemFooterProps,
  InboxItemUnreadDotProps,
  InboxItemHoverActionsProps,
  InboxItemHoverActionProps,
  InboxSkeletonProps,
} from "./Inbox/Inbox";
export type {
  InputProps,
  InputVariant,
  InputIconProps,
} from "./Input/Input";
export type { LabelProps } from "./Label/Label";
export type {
  PaginationProps,
  PaginationContentProps,
  PaginationItemProps,
  PaginationLinkProps,
  PaginationPreviousProps,
  PaginationNextProps,
  PaginationEllipsisProps,
} from "./Pagination/Pagination";
export type {
  PopoverTriggerProps,
  PopoverAnchorProps,
  PopoverContentProps,
} from "./Popover/Popover";
export type {
  HoverCardProps,
  HoverCardTriggerProps,
  HoverCardContentProps,
} from "./HoverCard/HoverCard";
export type {
  RadioGroupProps,
  RadioGroupItemProps,
  RadioGroupCardProps,
} from "./RadioGroup/RadioGroup";
export type {
  SelectProps,
  SelectGroupProps,
  SelectValueProps,
  SelectTriggerProps,
  SelectTriggerVariant,
  SelectContentProps,
  SelectItemProps,
} from "./Select/Select";
export type {
  SheetProps,
  SheetOverlayProps,
  SheetContentProps,
  SheetSize,
  SheetHeaderProps,
  SheetFooterProps,
  SheetActionProps,
  SheetTitleProps,
  SheetDescriptionProps,
  SheetCloseProps,
  SheetBodyProps,
  SheetInlineFieldProps,
  SheetInlineLabelProps,
  SheetInlineInputProps,
  SheetCloseIconProps,
} from "./Sheet/Sheet";
export type {
  SidebarProviderProps,
  SidebarProps,
  SidebarGapProps,
  SidebarTriggerProps,
  SidebarMenuButtonProps,
  SidebarMenuSubButtonProps,
  SidebarWorkspaceButtonProps,
} from "./Sidebar/Sidebar";
export type { SonnerProps } from "./Sonner/Sonner";
export type { SpinnerProps } from "./Spinner/Spinner";
export type { StepsProps } from "./Steps/Steps";
export type { SwitchProps } from "./Switch/Switch";
export type {
  TableRootProps,
  TableHeaderProps,
  TableBodyProps,
  TableFooterProps,
  TableRowProps,
  TableHeadProps,
  TableSortableHeadProps,
  TableCellProps,
  TableCaptionProps,
  TableStickyHeaderOptions,
} from "./Table/Table";
export type {
  TabsProps,
  TabsVariant,
  TabsListProps,
  TabsTriggerProps,
  TabsContentProps,
} from "./Tabs/Tabs";
export type { TextareaProps, TextareaVariant } from "./Textarea/Textarea";
export type {
  ToggleProps,
  ToggleIconProps,
} from "./Toggle/Toggle";
export type { ToggleGroupItemProps } from "./ToggleGroup/ToggleGroup";
export type {
  TooltipProps,
  TooltipProviderProps,
  TooltipTriggerProps,
  TooltipContentProps,
  TooltipVariant,
} from "./Tooltip/Tooltip";
export type {
  DropdownMenuProps,
  DropdownMenuTriggerProps,
  DropdownMenuPortalProps,
  DropdownMenuContentProps,
  DropdownMenuGroupProps,
  DropdownMenuLabelProps,
  DropdownMenuItemProps,
  DropdownMenuCheckboxItemProps,
  DropdownMenuRadioGroupProps,
  DropdownMenuRadioItemProps,
  DropdownMenuItemIndicatorProps,
  DropdownMenuSeparatorProps,
  DropdownMenuShortcutProps,
  DropdownMenuSubProps,
  DropdownMenuSubTriggerProps,
  DropdownMenuSubContentProps,
  DropdownMenuItemIconProps,
} from "./DropdownMenu/DropdownMenu";
export type {
  InputOtpProps,
  InputOtpSlotProps,
  InputOtpGroupProps,
  InputOtpSeparatorProps,
} from "./InputOtp/InputOtp";

// Round B: tables (types)
export type { DataTablePaginationProps } from "./DataTable/DataTablePagination";
export type { DataTableColumnsToggleProps } from "./DataTable/DataTableColumnsToggle";
export type { SortableColumnHeaderProps } from "./DataTable/sortable-column-header";
// Round B: combobox
export type { ComboboxFilter } from "./Combobox/Combobox";
// Round B: surfaces
export type { NoticeProps, NoticeTone } from "./Notice/Notice";
export type {
  DataCardProps,
  DataCardFrameProps,
  DataCardBlockProps,
  DataCardTitleProps,
} from "./DataCard/DataCard";
export type { EmptyStateProps, EmptyStateVariant } from "./EmptyState/EmptyState";
export type { SkeletonProps } from "./Skeleton/Skeleton";
// Round B: shell
export type { SidebarCollapsible } from "./Sidebar/Sidebar";
export type { NotificationBellProps } from "./NotificationBell/NotificationBell";
export type { ConfirmDialogProps } from "./ConfirmDialog/ConfirmDialog";

// Salidas a la venta (from Malbec Live, UI-15): the dot spiral, the slot number, the live grape,
// the occupancy meter, the data tile and the glow card behind the spiral.
export { DotSpiral } from "./DotSpiral/DotSpiral";
export type { DotSpiralProps } from "./DotSpiral/DotSpiral";
export { SlotNumber } from "./SlotNumber/SlotNumber";
export type { SlotNumberProps } from "./SlotNumber/SlotNumber";
export { RollingDigits } from "./SlotNumber/RollingDigits";
export type { RollingDigitsProps } from "./SlotNumber/RollingDigits";
export { LiveIndicator } from "./LiveIndicator/LiveIndicator";
export type { LiveIndicatorProps } from "./LiveIndicator/LiveIndicator";
export { Meter } from "./Meter/Meter";
export type { MeterProps } from "./Meter/Meter";
export { Tile } from "./Tile/Tile";
export type { TileProps } from "./Tile/Tile";
export { GlowBackdrop } from "./GlowBackdrop/GlowBackdrop";
export type { GlowBackdropProps } from "./GlowBackdrop/GlowBackdrop";
