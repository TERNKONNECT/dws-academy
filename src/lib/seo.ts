import { useEffect } from "react";
import SEO from "./seoRoutes.json";

export const SITE_URL = SEO.site;

interface PageMeta {
  title: string;
  description: string;
  /** The page's path, for the canonical link and the share card. */
  path: string;
  /** An absolute URL or a site path, for the share picture. */
  image?: string;
}

function setMeta(attr: "name" | "property", key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", value);
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
}

/** Sets the browser title, description, canonical link and share card for a page. */
export function applyPageMeta({ title, description, path, image }: PageMeta) {
  const url = `${SITE_URL}${path === "/" ? "" : path}`;
  const img = image ? (image.startsWith("http") ? image : `${SITE_URL}${image}`) : `${SITE_URL}${SEO.image}`;
  document.title = title;
  setMeta("name", "description", description);
  setMeta("property", "og:title", title);
  setMeta("property", "og:description", description);
  setMeta("property", "og:url", url);
  setMeta("property", "og:image", img);
  setMeta("name", "twitter:title", title);
  setMeta("name", "twitter:description", description);
  setMeta("name", "twitter:image", img);
  setCanonical(url);
}

export function usePageMeta(meta: PageMeta | null) {
  const key = meta ? `${meta.title}|${meta.description}|${meta.path}|${meta.image ?? ""}` : "";
  useEffect(() => {
    if (meta) applyPageMeta(meta);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

/** Title and description for a fixed route, from the shared list (also used at build time). */
export function routeMeta(path: string): PageMeta | null {
  const r = (SEO.routes as Record<string, { title: string; description: string }>)[path];
  return r ? { ...r, path } : null;
}

/** "[Course name] Course (Online) | SOEA", as agreed for every course page. */
export function courseMeta(course: { id: string; title: string; description?: string; thumbnail?: string }): PageMeta {
  const text = String(course.description || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return {
    title: `${course.title} Course (Online) | SOEA`,
    description:
      (text.length > 155 ? `${text.slice(0, 152).trimEnd()}…` : text) ||
      `${course.title}: a self-paced online course from School of Events Africa, with a certificate when you finish.`,
    path: `/courses/${course.id}`,
    image: course.thumbnail || undefined,
  };
}
