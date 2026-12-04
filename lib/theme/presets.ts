import type { ThemeConfig } from "./tokens";

export const malbecRecords: ThemeConfig = {
  name: "Records",
  light: {
    accent: "#CCB9C4",
    primary: "#621543",
    foreground: "#1A1A1F",
    "background-100": "#F8F8F8",
    "background-200": "#F1F0EE",
    "background-300": "#E4E2DF",
  },
  dark: {
    accent: "#DFC8D5",
    primary: "#C4366F",
    foreground: "#E4E2DF",
    "background-100": "#0C0A0B",
    "background-200": "#1A1118",
    "background-300": "#261A21",
  },
};

export const publishing: ThemeConfig = {
  name: "Publishing",
  light: {
    accent: "#D5A7A7",
    primary: "#891B1B",
    foreground: "#1A1A1F",
    "background-100": "#F8F8F8",
    "background-200": "#F1F0EE",
    "background-300": "#E4E2DF",
  },
  dark: {
    accent: "#E8C0C0",
    primary: "#C43030",
    foreground: "#E4E2DF",
    "background-100": "#0D0909",
    "background-200": "#1C1111",
    "background-300": "#281818",
  },
};

export const artist: ThemeConfig = {
  name: "Artist",
  light: {
    accent: "#8F9D98",
    primary: "#0A3D2F",
    foreground: "#1A1A1F",
    "background-100": "#F8F8F8",
    "background-200": "#F1F0EE",
    "background-300": "#E4E2DF",
  },
  dark: {
    accent: "#ADC4BC",
    primary: "#1A6B52",
    foreground: "#E4E2DF",
    "background-100": "#080D0B",
    "background-200": "#0F1E18",
    "background-300": "#162B23",
  },
};

export const booking: ThemeConfig = {
  name: "Booking",
  light: {
    accent: "#8FA9AF",
    primary: "#246E80",
    foreground: "#1A1A1F",
    "background-100": "#F8F8F8",
    "background-200": "#F1F0EE",
    "background-300": "#E4E2DF",
  },
  dark: {
    accent: "#AAC8D2",
    primary: "#2D8FA8",
    foreground: "#E4E2DF",
    "background-100": "#080D0E",
    "background-200": "#0E1E23",
    "background-300": "#142C34",
  },
};

export const live: ThemeConfig = {
  name: "Live",
  light: {
    accent: "#B2B7C7",
    primary: "#152362",
    foreground: "#1A1A1F",
    "background-100": "#F8F8F8",
    "background-200": "#F1F0EE",
    "background-300": "#E4E2DF",
  },
  dark: {
    accent: "#C8CCDE",
    primary: "#2D40A8",
    foreground: "#E4E2DF",
    "background-100": "#080A10",
    "background-200": "#0E1228",
    "background-300": "#141A38",
  },
};

/**
 * Malbec Platform, the staff console. Same colour as Customer Strategy: black in light, inverted to
 * white in dark, which is why the dark scheme also sets the text drawn on primary.
 */
export const platform: ThemeConfig = {
  name: "Platform",
  light: {
    accent: "#C9C9CD",
    primary: "#09090B",
    foreground: "#1A1A1F",
    "background-100": "#F8F8F8",
    "background-200": "#F1F0EE",
    "background-300": "#E4E2DF",
  },
  dark: {
    accent: "#D4D4D8",
    primary: "#FAFAFA",
    "primary-foreground": "#09090B",
    foreground: "#E4E2DF",
    "background-100": "#0C0C0D",
    "background-200": "#18181B",
    "background-300": "#232326",
  },
};
