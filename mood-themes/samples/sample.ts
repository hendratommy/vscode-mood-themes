// Mix two swatches by weight.
// Covers: keywords, word operators, const, built-in constants, types, call arguments, brackets.
import { readFileSync } from "node:fs";

export interface Swatch {
  name: string;
  hex: `#${string}`;
}

export type Plate = { id: number; colors: Swatch[]; tags?: readonly string[] };

const PLATE_LIMIT = 348; // user const: default text, not the number colour
const GOLDEN = Math.PI / 2; // Math.PI is a built-in constant: number colour

enum Mode {
  Dark = "dark",
  Light = "light",
}

/** Weighted blend of two swatches; `w` is the share of `b`. */
export function mix(a: Swatch, b: Swatch, w = 0.5): Swatch {
  if (typeof w !== "number" || w < 0 || w > 1) {
    throw new RangeError(`weight must be 0–1, got ${w}`);
  }
  const channel = (i: number) =>
    Math.round(parseInt(a.hex.slice(i, i + 2), 16) * (1 - w) + parseInt(b.hex.slice(i, i + 2), 16) * w);
  const hex = [1, 3, 5].map((i) => channel(i).toString(16).padStart(2, "0")).join("");
  return { name: `${a.name} + ${b.name}`, hex: `#${hex}` };
}

export class Library<T extends Plate> {
  private plates = new Map<number, T>();

  constructor(private readonly mode: Mode = Mode.Dark) {}

  add(plate: T): this {
    if (!(plate.id > 0 && plate.id <= PLATE_LIMIT)) return this;
    this.plates.set(plate.id, plate);
    return this;
  }

  has(id: number): boolean {
    return id in Object.fromEntries(this.plates) && this.plates.get(id) instanceof Object;
  }
}

const data = JSON.parse(readFileSync("./sample.json", "utf8")) as Plate;
console.log(new Library().add(data).has(data.id), GOLDEN.toFixed(3), null ?? undefined, true);
