import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import * as chartsEntry from "../charts";
import * as tokens from "./chart-tokens";
import * as chartStyle from "./chart-style";
import * as barrel from "../main";

const source = (file: string) => readFileSync(resolve(import.meta.dirname, file), "utf8");

describe("server-safe chart values (malbec-ui/charts)", () => {
  it("chart-tokens has no 'use client' and no runtime React import", () => {
    const code = source("chart-tokens.ts");
    expect(code).not.toMatch(/^\s*["']use client["']/m);
    expect(code).not.toMatch(/^import (?!type )[^\n]*from ["']react["']/m);
    expect(source("../charts.ts")).not.toMatch(/^\s*["']use client["']/m);
  });

  it("the charts entry exposes the values the apps paint with", () => {
    expect(chartsEntry.CHART_LABEL_INK).toBe("rgba(63, 63, 70, 0.92)");
    expect(chartsEntry.CHART_AXIS_TEXT).toBe("var(--color-malbec-muted-text, #8c8c94)");
    expect(chartsEntry.CHART_TICK).toEqual({ fill: chartsEntry.CHART_AXIS_TEXT, fontSize: 11 });
    expect(chartsEntry.SERIES_SINGLE).toBe(`rgba(${chartsEntry.SERIES_INK}, ${chartsEntry.SERIES_SINGLE_ALPHA})`);
    expect(chartsEntry.areaColor(1)).toBe("rgba(72, 67, 61, 0.7)");
  });

  it("chart-style and the barrel re-export the very same values (no drift, imports keep working)", () => {
    for (const [name, value] of Object.entries(tokens)) {
      expect(chartStyle[name as keyof typeof chartStyle], name).toBe(value);
      expect(barrel[name as keyof typeof barrel], name).toBe(value);
      expect(chartsEntry[name as keyof typeof chartsEntry], name).toBe(value);
    }
    expect(barrel.ChartCard).toBe(chartStyle.ChartCard);
    expect(barrel.ChartMarkDefs).toBe(chartStyle.ChartMarkDefs);
  });
});
