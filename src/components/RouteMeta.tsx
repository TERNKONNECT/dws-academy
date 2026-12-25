import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { applyPageMeta, routeMeta } from "@/lib/seo";

/**
 * Keeps the browser title, description and share card in step with the page, for
 * the fixed pages listed in src/lib/seoRoutes.json. Course pages set their own.
 */
const RouteMeta = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    const meta = routeMeta(path);
    if (meta) applyPageMeta(meta);
    else if (!path.startsWith("/courses/")) document.title = "School of Events Africa";
  }, [pathname]);
  return null;
};

export default RouteMeta;
