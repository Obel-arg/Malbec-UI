import { describe, expect, it } from "vitest";

import { slotReels } from "./slot-reels";

describe("slotReels (MLIVE-489)", () => {
  it("spins from the first digit that changes to the right and keeps the rest still", () => {
    const cells = slotReels("22.719", "22.747", 2);
    expect(cells.map((cell) => cell.to).join("")).toBe("22.747");
    expect(cells.slice(0, 4).every((cell) => cell.reel === null)).toBe(true);
    expect(cells[4]!.reel).toEqual(["1", "5", "8", "4"]);
    expect(cells[5]!.reel?.[0]).toBe("9");
    expect(cells[5]!.reel?.at(-1)).toBe("7");
    expect(cells[5]!.reel).toHaveLength(6);
  });

  it("starts a new leading digit from blank", () => {
    const cells = slotReels("9.999", "10.002", 1);
    expect(cells[0]!.reel?.[0]).toBe("");
    expect(cells[0]!.reel?.at(-1)).toBe("1");
    expect(cells[2]!.reel).toBeNull();
  });

  it("does not spin when nothing changes", () => {
    expect(slotReels("1.234", "1.234", 3).every((cell) => cell.reel === null)).toBe(true);
  });

  it("marks the characters the number did not have, so their place opens instead of pushing the rest", () => {
    // 93 → 104: el 1 es nuevo; el 0 y el 4 ocupan lugares que ya estaban.
    expect(slotReels("93", "104", 1).map((cell) => cell.enters)).toEqual([true, false, false]);
    // 999 → 1.000: el 1 y el separador de miles son nuevos.
    expect(slotReels("999", "1.000", 1).map((cell) => cell.enters)).toEqual([true, true, false, false, false]);
    // 9 → 10 y sin cambio de ancho.
    expect(slotReels("9", "10", 1).map((cell) => cell.enters)).toEqual([true, false]);
    expect(slotReels("25", "42", 1).every((cell) => !cell.enters)).toBe(true);
  });
});
