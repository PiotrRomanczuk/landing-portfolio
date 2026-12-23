/** Fret per string, low E to high E; 0 = open, null = not played. */
export type Chord = { name: string; frets: (number | null)[] };

/** The progression the guitar picture plays; it ends on the first chord, the one drawn without motion. */
export const CHORDS: Chord[] = [
  { name: "C", frets: [null, 3, 2, 0, 1, 0] },
  { name: "G", frets: [3, 2, 0, 0, 0, 3] },
  { name: "Em", frets: [0, 2, 2, 0, 0, 0] },
  { name: "D", frets: [null, null, 0, 2, 3, 2] },
];

export const STRING_GAP = 32;
export const FRET_GAP = 44;

/** Dot position and look inside the diagram: fretted = filled, open = ring above the nut, unplayed = faint ring. */
export function dot(fret: number | null) {
  return {
    cy: fret ? (fret - 0.5) * FRET_GAP : -16,
    r: fret ? 11 : 6,
    fillOpacity: fret ? 1 : 0,
    opacity: fret === null ? 0.25 : 1,
  };
}
