/** Stroke widths from the high E to the low E string. */
const GAUGES = [1, 1.25, 1.6, 2.2, 2.8, 3.4];

/** One of the six guitar strings that separate the rows. At rest a plain rule; cardStrings.ts makes it ring. */
export function CardString({ gauge }: { gauge: number }) {
  return (
    <svg className="card-string" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 20 Q50 20 100 20" strokeWidth={GAUGES[gauge] ?? GAUGES[5]} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
