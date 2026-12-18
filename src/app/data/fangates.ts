// Every download page (/link/<slug>): one entry per release in src/content/fangates.json, edited in
// the content panel ("Download pages") and all drawn by pages/Fangate.tsx. The download unlocks once
// SoundCloud and Instagram are followed, unless "Use an outside gate" is on: then the button opens
// the Hypeddit or DropLoud link instead, and the direct download stays saved for switching back.
import data from "../../content/fangates.json";

export type Platform = "spotify" | "apple" | "ytmusic" | "youtube" | "soundcloud" | "deezer";
export type GateTrack = { n: string; title: string; artists: string; preview: string; download: string };
export type Gate = {
  slug: string;
  title: string;
  artists: string;
  type: string;
  date: string;
  cover: string;
  links: [Platform, string][];
  download?: string;
  gate?: false;
  // more Instagram accounts to follow before the download unlocks
  follows?: { name: string; href: string }[];
  tracks?: GateTrack[];
  blurb?: string;
  what?: "pack";
};

// As the panel saves it. It drops empty lists and fields, so everything but the basics is optional.
type Entry = {
  slug: string;
  title: string;
  artists?: string;
  type: string;
  date: string;
  cover: string;
  links?: { platform: Platform; url: string }[];
  download?: string;
  useOutsideGate?: boolean;
  outsideGate?: string;
  follows?: { name: string; href: string }[];
  tracks?: (Partial<GateTrack> & { title: string })[];
  blurb?: string;
  what?: string;
};

const clean = (s?: string) => s?.trim() || undefined;

const toGate = (e: Entry): Gate => {
  const outside = e.useOutsideGate ? clean(e.outsideGate) : undefined;
  const tracks = e.tracks?.length
    ? e.tracks.map((t, i) => ({
        n: clean(t.n) ?? String(i + 1).padStart(2, "0"),
        title: t.title,
        artists: t.artists ?? e.artists ?? "Stripes",
        preview: clean(t.preview) ?? "none",
        download: t.download ?? "",
      }))
    : undefined;
  return {
    slug: e.slug.trim().replace(/^\/?(link\/)?/, ""),
    title: e.title,
    artists: e.artists ?? "Stripes",
    type: e.type,
    date: e.date,
    cover: e.cover,
    links: (e.links ?? []).filter((l) => l.platform && clean(l.url)).map((l) => [l.platform, l.url.trim()]),
    download: outside ?? clean(e.download),
    ...(outside ? { gate: false as const } : {}),
    ...(e.follows?.length ? { follows: e.follows } : {}),
    // with an outside gate the tracks keep their previews, and its one button stands in for their downloads
    ...(tracks ? { tracks } : {}),
    blurb: clean(e.blurb),
    ...(e.what === "pack" ? { what: "pack" as const } : {}),
  };
};

export const gates: Gate[] = (data.items as Entry[]).map(toGate);

export const gateFor = (slug: string) => gates.find((g) => g.slug === slug);
