import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { BOARD } from "@/data/board-copy";
import { CONTACT } from "@/data/contact";
import { HERO } from "@/data/hero";
import { LOCALES } from "@/data/locale";
import { SITE_HOST } from "@/lib/site";

/** The picture shown when a page is shared. Made once, at build, from local fonts and the site's own texts. */
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

const INK = "#111";
const YELLOW = "#ffd500";
const local = (...parts: string[]) => readFile(path.join(process.cwd(), "src", ...parts));

export async function GET(_request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const locale = lang === "en" ? "en" : "pl";
  const [wide, narrow, portrait] = await Promise.all([
    local("fonts", "share", "SpecialGothicExpandedOne-Regular.ttf"),
    local("fonts", "share", "SpecialGothicCondensedOne-Regular.ttf"),
    local("assets", "portrait-share.png"),
  ]);
  const { past, now, next, later } = BOARD[locale].columns;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", position: "relative", background: YELLOW, color: INK, fontFamily: "wide" }}>
        <div style={{ height: 18, background: INK }} />
        <div style={{ display: "flex", flexDirection: "column", padding: "34px 0 0 56px", fontSize: 116, lineHeight: 0.92, letterSpacing: "-0.035em" }}>
          <span>{CONTACT.firstName}</span>
          <span>{CONTACT.lastName}</span>
        </div>
        <div style={{ height: 4, marginTop: 30, background: INK }} />
        <div style={{ padding: "24px 56px 0", fontSize: 42, letterSpacing: "-0.02em" }}>{HERO[locale].role}</div>
        <div style={{ padding: "14px 56px 0", fontFamily: "narrow", fontSize: 34 }}>{SITE_HOST}</div>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse draws a plain <img> */}
        <img src={`data:image/png;base64,${portrait.toString("base64")}`} width={630} height={455} alt="" style={{ position: "absolute", right: -92, bottom: 84 }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 84, display: "flex", alignItems: "center", gap: 64, padding: "0 56px", background: INK, color: "#fff", fontFamily: "narrow", fontSize: 40 }}>
          <span>{past}</span>
          <span style={{ color: YELLOW }}>{now}</span>
          <span>{next}</span>
          <span>{later}</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "wide", data: wide, weight: 400 },
        { name: "narrow", data: narrow, weight: 400 },
      ],
    },
  );
}
