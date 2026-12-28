import raw from "../generated/manifest.json";

export interface ManifestItem {
  slug: string;
  title: Record<"zh" | "en", string>;
  description: Record<"zh" | "en", string>;
}

export interface ManifestGroup {
  id: string;
  label: Record<"zh" | "en", string>;
  items: ManifestItem[];
}

export interface Manifest {
  base: string;
  groups: ManifestGroup[];
}

export const manifest = raw as Manifest;
