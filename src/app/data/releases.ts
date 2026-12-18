import data from "../../content/releases.json";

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

// The newest release, featured at the top of the homepage and the Music page, and in the
// loading animation. A single has one track; an EP lists them all.
// (?v=2 skips Cloudflare's cached copy of the old file under the same name)
export const ep = {
  title: "Lost In You",
  type: "Single",
  date: "18 Dec 2026",
  image: "https://assets.musicbystripes.com/releases%20cover%20arts/Lost_In_You_Artwork.jpg?v=2",
  link: "/link/lostinyou",
  tracks: [{ n: "01", title: "Lost In You", artists: "Toxic Wraith, Stripes, Chen Chao", preview: "lostinyou" }],
};
// how the type reads mid-sentence ("New single", "Listen to the EP")
export const epKind = ep.type === "EP" ? "EP" : ep.type.toLowerCase();
