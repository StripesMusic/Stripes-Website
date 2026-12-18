import data from "../../content/releases.json";
import featuredData from "../../content/featured.json";
import { gateFor, gates } from "./fangates";

export type Collaborator = { name: string; image: string; link: string };

export type Release = {
  title: string;
  type: string;
  date: string;
  image: string;
  link: string;
  collaborators: Collaborator[];
  // the clip's file name in previews/ (or its full link) when it isn't the link slug; "none" while there's no clip
  preview?: string;
};

// Newest first, in src/content/releases.json. The homepage and the Music page both read from here.
// The panel drops an empty "With" list when it saves, so a release may come without collaborators.
export const releases = (data.items as Partial<Release>[]).map((r) => ({ ...r, collaborators: r.collaborators ?? [] }) as Release);

// Preview clips live on R2 at previews/<name>.mp3. The name is the fangate slug
// ("/link/forgetyou" -> "forgetyou") unless the release says otherwise.
export const clipUrl = (name: string) => (/^https?:/.test(name) ? name : `https://assets.musicbystripes.com/previews/${name}.mp3`);
export const previewUrl = (r: Release) =>
  r.preview === "none" ? null : clipUrl(r.preview || r.link.split("/").pop()!);

// The release featured at the top of the homepage and the Music page, and in the loading
// animation: the download page named in src/content/featured.json (panel: "Featured release").
// An EP lists its tracks; a single is one track whose preview is named after its page.
const featured = gateFor(featuredData.page.trim().replace(/^\/?(link\/)?/, "")) ?? gates[gates.length - 1];
export const ep = {
  title: featured.title,
  type: featured.type,
  date: featured.date,
  image: featured.cover,
  link: `/link/${featured.slug}`,
  tracks: featured.tracks?.map(({ n, title, artists, preview }) => ({ n, title, artists, preview })) ?? [
    {
      n: "01",
      title: featured.title,
      artists: featured.artists,
      preview: releases.find((r) => r.link === `/link/${featured.slug}`)?.preview ?? featured.slug,
    },
  ],
};
// how the type reads mid-sentence ("New single", "Listen to the EP")
export const epKind = ep.type === "EP" ? "EP" : ep.type.toLowerCase();
