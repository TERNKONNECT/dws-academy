import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { eventsApi } from "@/api/events";
import { ChevronLeft, ChevronRight, Image as ImageIcon, Loader2, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

/** Size pattern for the photo mosaic on wider screens (repeats every 10 photos). */
const TILE = [
  "md:col-span-2 md:row-span-2",
  "",
  "",
  "md:col-span-2",
  "md:row-span-2",
  "md:row-span-2",
  "",
  "",
  "md:col-span-2",
  "",
];

/**
 * Every gallery photo, newest event first, with album tabs from the categories set in
 * Admin › Events & Gallery. Tap a photo to see it large and swipe through that album.
 */
export function GallerySection() {
  const { data: events, isLoading } = useQuery({
    queryKey: ["events"],
    queryFn: eventsApi.getAll,
  });
  const [album, setAlbum] = useState("");
  const [open, setOpen] = useState<number | null>(null);

  const all = useMemo(() => {
    const list = Array.isArray(events) ? [...events] : [];
    list.sort((a, b) => String(b.date ?? b.createdAt ?? "").localeCompare(String(a.date ?? a.createdAt ?? "")));
    return list
      .flatMap((event) =>
        (event.images || []).map((img) => ({ ...img, eventName: event.name, album: img.category?.name || "" })),
      )
      // Photos in a category the team has switched off stay hidden.
      .filter((img) => img.category?.isActive !== false);
  }, [events]);
  const albums = useMemo(() => Array.from(new Set(all.map((i) => i.album).filter(Boolean))), [all]);
  const images = album ? all.filter((i) => i.album === album) : all;

  if (isLoading) {
    return (
      <div id="gallery" className="flex justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Loading photos" />
      </div>
    );
  }

  if (all.length === 0) {
    return (
      <section id="gallery" className="rounded-[20px] bg-[#F7F6F3] py-20 text-center">
        <ImageIcon className="mx-auto mb-4 h-12 w-12 text-[#8A877F]" aria-hidden="true" />
        <p className="text-lg text-[#5C5A55]">Check back soon for session photos.</p>
      </section>
    );
  }

  const current = open !== null ? images[open] : null;
  const step = (by: number) => setOpen((i) => (i === null ? i : (i + by + images.length) % images.length));
  const tab = (label: string, value: string) => (
    <button
      key={label}
      role="tab"
      aria-selected={album === value}
      type="button"
      onClick={() => {
        setAlbum(value);
        setOpen(null);
      }}
      className={`rounded-full px-[18px] py-[11px] text-[14px] transition-colors ${
        album === value
          ? "bg-[#141414] font-bold text-white"
          : "border border-[#DAD7CF] bg-white font-semibold text-[#141414] hover:border-[#141414]"
      }`}
    >
      {label}
    </button>
  );

  return (
    <section id="gallery" className="flex flex-col gap-7">
      {albums.length > 1 && (
        <div role="tablist" aria-label="Albums" className="flex flex-wrap gap-2.5">
          {tab("All", "")}
          {albums.map((a) => tab(a, a))}
        </div>
      )}

      <div className="grid grid-flow-dense auto-rows-[150px] grid-cols-2 gap-3 md:auto-rows-[180px] md:grid-cols-4 md:gap-3.5">
        {images.map((img, index) => (
          <button
            key={img.id}
            type="button"
            onClick={() => setOpen(index)}
            className={`group relative overflow-hidden rounded-[20px] bg-[#F3EFE3] ${TILE[index % TILE.length]}`}
            aria-label={`Open photo from ${img.eventName}`}
          >
            <img
              src={img.url}
              alt={`Photo from ${img.eventName}`}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            {index === 0 && (
              <span className="absolute bottom-3.5 left-3.5 rounded-full bg-[#141414] px-3 py-1.5 text-[13px] font-bold text-white">
                {img.eventName}
              </span>
            )}
          </button>
        ))}
      </div>

      <Dialog open={current !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-5xl border-0 bg-black p-0 [&>button]:hidden">
          <DialogTitle className="sr-only">{current ? `Photo from ${current.eventName}` : "Photo"}</DialogTitle>
          {current && (
            <div
              className="relative"
              onTouchStart={(e) => ((e.currentTarget as HTMLElement).dataset.x = String(e.touches[0].clientX))}
              onTouchEnd={(e) => {
                const start = Number((e.currentTarget as HTMLElement).dataset.x);
                const dx = e.changedTouches[0].clientX - start;
                if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
              }}
            >
              <img src={current.url} alt={`Photo from ${current.eventName}`} className="max-h-[85vh] w-full object-contain" />
              <p className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-[13px] text-white">
                {current.eventName} · {(open ?? 0) + 1} of {images.length}
              </p>
              <button type="button" onClick={() => setOpen(null)} aria-label="Close" className="absolute right-3 top-3 rounded-full bg-black/60 p-2 text-white">
                <X className="h-5 w-5" />
              </button>
              {images.length > 1 && (
                <>
                  <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white">
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button type="button" onClick={() => step(1)} aria-label="Next photo" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white">
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
