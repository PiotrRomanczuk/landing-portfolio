/** A one-letter word followed by a space: "w Iliard", "faktur i HR", in English "I can", "a whole lesson". */
const HANGING = /(^|[\s(„])([aiouwzAIOUWZ])\s+(?=\S)/g;

/** A one-letter word never ends a line, so the space after it does not break. A rule in Polish, better to read in English. */
export function noHanging(text: string): string {
  const glue = (value: string) => value.replace(HANGING, "$1$2\u00a0");
  return glue(glue(text)); // twice, because two such words in a row share a space
}

/** The same for every text of a copy object. */
export function tidy<T>(value: T): T {
  if (typeof value === "string") return noHanging(value) as T;
  if (Array.isArray(value)) return value.map((item) => tidy(item)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, tidy(item)])) as T;
  }
  return value;
}
