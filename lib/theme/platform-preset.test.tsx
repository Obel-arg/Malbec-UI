import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MalbecThemeProvider } from "./MalbecThemeProvider";
import * as presets from "./presets";
import { TOKEN_NAMES, TOKEN_TO_CSS_VAR } from "./tokens";

describe("platform preset (UI-13)", () => {
  it("uses the Customer Strategy black in light and its inverted white in dark", () => {
    expect(presets.platform).toMatchObject({
      name: "Platform",
      light: { primary: "#09090B" },
      dark: { primary: "#FAFAFA", "primary-foreground": "#09090B" },
    });
  });

  it("lets a theme set the text colour drawn on primary", () => {
    expect(TOKEN_NAMES).toContain("primary-foreground");
    expect(TOKEN_TO_CSS_VAR["primary-foreground"]).toBe("--color-primary-foreground");
  });

  afterEach(() => vi.unstubAllGlobals());

  it("writes primary-foreground into the dark block only, so light keeps #fafafa", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
    const html = renderToStaticMarkup(
      <MalbecThemeProvider theme={presets.platform}>
        <span />
      </MalbecThemeProvider>,
    );
    const root = html.slice(html.indexOf(":root"), html.indexOf(".dark"));
    const dark = html.slice(html.indexOf(".dark"));
    expect(root).not.toContain("--color-primary-foreground");
    expect(dark).toContain("--color-primary-foreground: #09090B;");
  });
});
