export const metadata = {
  title: "Romanczuk · Writing Desk",
  robots: { index: false, follow: false },
};

/** Sanity Studio brings its own styles, so its document is bare. */
export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
