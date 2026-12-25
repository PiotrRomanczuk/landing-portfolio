import PICTURES from "@/data/pictures.json";

export type PictureName = keyof typeof PICTURES;

type Props = { name: PictureName; alt: string; sizes: string; loading?: "eager" | "lazy"; fetchPriority?: "high" };

/** A picture made ahead in several widths (`npm run pictures`). The browser takes the one it needs, and nobody waits for it to be made. */
export function Picture({ name, alt, sizes, loading = "lazy", fetchPriority }: Props) {
  const { width, height, files } = PICTURES[name];
  const widths = Object.entries(files).map(([size, file]) => ({ size, address: `/pictures/${file}` }));
  return (
    // next/image makes a width when it is first asked for. If that visitor hangs up meanwhile, `next start` never sends it to anyone.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={widths.at(-1)?.address}
      srcSet={widths.map(({ size, address }) => `${address} ${size}w`).join(", ")}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
    />
  );
}
