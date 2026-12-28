export type Lang = "zh" | "en";

export const SITE = "https://lza6.github.io";
export const BASE = "/100x-engineer-skill";
export const REPO_URL = "https://github.com/lza6/100x-engineer-skill";

export const withBase = (pathname: string): string => {
  const p = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return p === "/" ? `${BASE}/` : `${BASE}${p}`;
};

export const absUrl = (pathname: string): string =>
  `${SITE}${withBase(pathname)}`;

export const langPath = (lang: Lang, pathname: string): string => {
  if (lang === "zh") return pathname;
  return pathname === "/" ? "/en/" : `/en${pathname}`;
};

export const docPath = (lang: Lang, slug: string): string =>
  langPath(lang, `/docs/${slug}/`);

export const altLang = (lang: Lang): Lang => (lang === "zh" ? "en" : "zh");
