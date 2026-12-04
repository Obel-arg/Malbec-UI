import type { Preview } from "@storybook/react-vite";
import { themes } from "storybook/theming";
import "@fontsource-variable/inter";
import { MalbecLabelsProvider } from "../lib/i18n/MalbecLabelsProvider";
import type { MalbecLocale } from "../lib/i18n/labels";
import { MalbecThemeProvider } from "../lib/theme/MalbecThemeProvider";
import {
  booking,
  live,
  malbecRecords,
  artist,
  platform,
  publishing,
} from "../lib/theme/presets";
import type { ThemeConfig, ThemeMode } from "../lib/theme/tokens";
import "../lib/styles.css";

const presetMap: Record<string, ThemeConfig> = {
  malbecRecords,
  publishing,
  artist,
  booking,
  live,
  platform,
};

const preview: Preview = {
  globalTypes: {
    malbecTheme: {
      description: "Malbec OS product palette (accent, primary, backgrounds)",
      defaultValue: "malbecRecords",
      toolbar: {
        title: "Theme",
        icon: "paintbrush",
        dynamicTitle: true,
        items: [
          { value: "malbecRecords", title: "Records" },
          { value: "publishing", title: "Publishing" },
          { value: "artist", title: "Artist" },
          { value: "booking", title: "Booking" },
          { value: "live", title: "Live" },
          { value: "platform", title: "Platform" },
        ],
      },
    },
    malbecMode: {
      description: "Light / dark / system color scheme",
      defaultValue: "light",
      toolbar: {
        title: "Scheme",
        icon: "mirror",
        dynamicTitle: true,
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
          { value: "system", title: "System" },
        ],
      },
    },
    malbecLocale: {
      description: "Language of the texts components render on their own (MalbecLabelsProvider)",
      defaultValue: "es",
      toolbar: {
        title: "Language",
        icon: "globe",
        dynamicTitle: true,
        items: [
          { value: "es", title: "Español" },
          { value: "en", title: "English" },
        ],
      },
    },
  },
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    // Autodocs shows the meta JSDoc (incl. fenced ```tsx```) as the first “Description” block.
    docs: {
      canvas: { sourceState: "shown" },
      theme: themes.dark,
    },
    backgrounds: { disable: true },
    options: {
      storySort: {
        order: ["Changelog", "*"],
      },
    },
  },
  decorators: [
    (Story, context) => {
      const themeKey =
        (context.globals.malbecTheme as string | undefined) ??
        (context.parameters.malbecTheme as string | undefined) ??
        "malbecRecords";
      const theme = presetMap[themeKey] ?? malbecRecords;
      const mode =
        (context.globals.malbecMode as ThemeMode | undefined) ??
        (context.parameters.malbecMode as ThemeMode | undefined) ??
        "light";
      const locale = (context.globals.malbecLocale as MalbecLocale | undefined) ?? "es";
      return (
        <MalbecLabelsProvider locale={locale}>
        <MalbecThemeProvider
          key={`${themeKey}-${mode}`}
          theme={theme}
          defaultMode={mode}
        >
          <div className="malbec-font-sans ui:min-h-[calc(100svh-40px)] ui:bg-background-100 ui:p-8 ui:min-w-[calc(100svw-40px)] ui:flex ui:items-center ui:justify-center">
            <Story />
          </div>
        </MalbecThemeProvider>
        </MalbecLabelsProvider>
      );
    },
  ],
};

export default preview;
