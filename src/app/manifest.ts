import type { MetadataRoute } from "next";
import { HERO } from "@/data/hero";

/** Lets the site be kept on a phone's home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Piotr Romańczuk",
    short_name: "Romańczuk",
    description: HERO.pl.description,
    start_url: "/",
    display: "standalone",
    background_color: "#ffd500",
    theme_color: "#ffd500",
    lang: "pl",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
