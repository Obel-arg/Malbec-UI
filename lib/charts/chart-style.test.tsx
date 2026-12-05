import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  AREA_ALPHAS,
  ChartCard,
  ChartMarkDefs,
  CrosshairCursor,
  DottedGridLine,
  areaColor,
  makeStackedBarShape,
  seriesPaint,
  snapDotRowStart,
  snapToDotGrid,
  topCapPath,
  rightCapPath,
  BAR_CAP_RADIUS,
  CHART_INK,
  CHART_LABEL_INK,
  REFERENCE_LABEL,
  REFERENCE_LINE_PROPS,
  REFERENCE_MARK_PROPS,
  SERIES_INK,
  SINGLE_LINE_DOT,
  SINGLE_LINE_PROPS,
} from "./chart-style";
import * as barrel from "../main";

const svg = (el: React.ReactElement | null) =>
  render(<svg>{el}</svg>).container.querySelector("svg")!.firstElementChild;

describe("chart palette (charts.md §3)", () => {
  it("starts at the deepest tone and keeps the dark → light ranking", () => {
    expect(AREA_ALPHAS[0]).toBe(0.92);
    for (let i = 1; i < AREA_ALPHAS.length; i++) expect(AREA_ALPHAS[i]).toBeLessThan(AREA_ALPHAS[i - 1]);
  });

  it("uses the warm SERIES_INK for data and cycles by entity index", () => {
    expect(areaColor(0)).toBe("rgba(72, 67, 61, 0.92)");
    expect(areaColor(AREA_ALPHAS.length)).toBe(areaColor(0));
    expect(seriesPaint(AREA_ALPHAS.length + 1)).toBe(seriesPaint(1));
  });

  it("ChartMarkDefs ships one gradient per step plus the single-series one", () => {
    const { container } = render(<ChartMarkDefs />);
    expect(container.querySelectorAll("linearGradient")).toHaveLength(AREA_ALPHAS.length + 1);
  });
});

describe("dot grid (charts.md §5)", () => {
  it("snaps to the field's rows (phase 4, step 8)", () => {
    expect(snapToDotGrid(13)).toBe(12);
    expect(snapToDotGrid(17)).toBe(20);
    expect(snapDotRowStart(13)).toBe(20);
  });

  it("skips the baseline and dots the other guides", () => {
    expect(svg(<DottedGridLine x1={0} x2={100} y1={100} y2={100} x={0} y={0} width={100} height={100} />)!.tagName).toBe("g");
    const line = svg(<DottedGridLine x1={0} x2={100} y1={50} y2={50} x={0} y={0} width={100} height={100} />)!;
    expect(line.getAttribute("stroke-dasharray")).toBe("0 8");
    expect(line.getAttribute("y1")).toBe("52");
  });

  it("ChartCard paints the dot field", () => {
    const { container } = render(<ChartCard />);
    expect((container.firstChild as HTMLElement).style.backgroundSize).toBe("8px 8px");
  });
});

describe("marks (charts.md §4, §8)", () => {
  it("topCapPath is a plain rectangle without radius", () => {
    expect(topCapPath(0, 0, 10, 20, 0)).toBe("M0 0 h10 v20 h-10 Z");
  });

  it("topCapPath defaults to the 5px bar cap", () => {
    expect(BAR_CAP_RADIUS).toBe(5);
    expect(topCapPath(0, 0, 20, 40)).toBe(topCapPath(0, 0, 20, 40, BAR_CAP_RADIUS));
  });

  it("rightCapPath rounds only the RIGHT end of a horizontal bar", () => {
    expect(rightCapPath(0, 0, 20, 10, 0)).toBe("M0 0 h20 v10 h-20 Z");
    // Left edge stays square: it starts at the top-left corner with a straight run.
    expect(rightCapPath(0, 0, 40, 10)).toBe("M0 0 H35 Q40 0 40 5 V5 Q40 10 35 10 H0 Z");
  });

  it("the barrel exports cn so apps merge over the kit's ui: classes", () => {
    const merged = barrel.cn(barrel.TOOLTIP_CARD_CLASS, "min-w-[220px]");
    expect(merged).toContain("min-w-[220px]");
    expect(merged).not.toContain("ui:min-w-[168px]");
  });

  it("rounds only the top segment with a value, even when the last series is 0", () => {
    const keys = ["a", "b", "c"];
    const props = { x: 0, y: 0, width: 48, height: 20, fill: "x", payload: { a: 3, b: 2, c: 0 } };
    const capped = (key: string) => (svg(makeStackedBarShape(keys, key)(props))!.getAttribute("d") ?? "").includes("Q");
    expect(capped("b")).toBe(true);
    expect(capped("a")).toBe(false);
    expect(capped("c")).toBe(false);
  });

  it("makeStackedBarShape ignores Cell props by default (output unchanged)", () => {
    const props = {
      x: 0, y: 0, width: 48, height: 20, fill: "x", payload: { a: 3 },
      fillOpacity: 0.4, style: { cursor: "pointer" }, onClick: () => {},
    };
    const path = svg(makeStackedBarShape(["a"], "a")(props))!;
    expect(path.getAttributeNames().sort()).toEqual(["d", "fill", "stroke", "stroke-width"]);
  });

  it("makeStackedBarShape passes Cell props through with { cellProps: true }", () => {
    let clicked = 0;
    const props = {
      x: 0, y: 0, width: 48, height: 20, fill: "x", payload: { a: 3 },
      fillOpacity: 0.4, style: { cursor: "pointer" }, onClick: () => clicked++,
    };
    const path = svg(makeStackedBarShape(["a"], "a", { cellProps: true })(props)) as SVGPathElement;
    expect(path.getAttribute("fill-opacity")).toBe("0.4");
    expect(path.style.cursor).toBe("pointer");
    expect(path.getAttribute("stroke")).toBe("var(--color-background-100)");
    fireEvent.click(path);
    expect(clicked).toBe(1);
  });

  it("reference lines are chrome: cold CHART_INK, dashed, never the warm data ink", () => {
    const line = svg(<line {...REFERENCE_LINE_PROPS} x1={0} x2={100} y1={10} y2={10} />)!;
    expect(line.getAttribute("stroke")).toBe(`rgb(${CHART_INK})`);
    expect(line.getAttribute("stroke-dasharray")).toBe("6 4");
    expect(line.getAttribute("stroke-width")).toBe("1.25");
    expect(REFERENCE_MARK_PROPS.stroke).toBe(`rgba(${CHART_INK}, 0.55)`);
    for (const stroke of [REFERENCE_LINE_PROPS.stroke, REFERENCE_MARK_PROPS.stroke]) {
      expect(stroke).not.toContain(SERIES_INK);
    }
    expect(REFERENCE_LABEL.fill).toBe(CHART_LABEL_INK);
  });

  it("a single data line is drawn in the warm SERIES_INK", () => {
    const line = svg(<polyline {...SINGLE_LINE_PROPS} points="0,0 10,10" />)!;
    expect(line.getAttribute("stroke")).toBe(`rgba(${SERIES_INK}, 0.6)`);
    expect(line.getAttribute("stroke-width")).toBe("1.5");
    expect(line.getAttribute("fill")).toBe("none");
    expect(SINGLE_LINE_DOT.fill).toContain(SERIES_INK);
  });

  it("CrosshairCursor accepts a bar band and line points", () => {
    expect(svg(<CrosshairCursor x={10} y={0} width={20} height={100} />)!.getAttribute("x1")).toBe("20");
    expect(svg(<CrosshairCursor points={[{ x: 5, y: 0 }, { x: 5, y: 90 }]} />)!.getAttribute("y2")).toBe("90");
  });
});
