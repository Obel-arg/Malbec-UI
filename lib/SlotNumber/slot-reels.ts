/**
 * Un carácter del número: fijo (`reel` null) o un rodillo que va del valor viejo al nuevo. `enters`: el número no
 * tenía ese lugar (93 → 104, 999 → 1.000); su ancho se abre de a poco para que el resto no salte.
 */
export type SlotCell = { to: string; reel: string[] | null; enters: boolean };

/**
 * Las columnas de la tragamonedas del contador (MLIVE-489): desde el primer dígito que cambia hacia la
 * derecha, cada dígito gira por `spins` números (dos más por cada columna, así los de la derecha frenan
 * después) antes de caer en el nuevo. Lo que está a la izquierda del cambio queda quieto.
 */
export function slotReels(from: string, to: string, spins: number): SlotCell[] {
  const width = Math.max(from.length, to.length);
  const before = from.padStart(width, " ");
  const after = to.padStart(width, " ");
  const firstChange = [...after].findIndex((char, index) => char !== before[index]);
  const cells: SlotCell[] = [];
  let order = 0;
  for (let index = 0; index < width; index++) {
    const char = after[index]!;
    if (char === " ") continue;
    const enters = before[index] === " ";
    if (firstChange === -1 || index < firstChange || !/\d/.test(char)) {
      cells.push({ to: char, reel: null, enters });
      continue;
    }
    const previous = before[index] === " " ? "" : before[index]!;
    const filler = Array.from({ length: spins + order * 2 }, (_, step) => String((Number(char) + 3 * step + 1) % 10));
    cells.push({ to: char, reel: [previous, ...filler, char], enters });
    order++;
  }
  return cells;
}
