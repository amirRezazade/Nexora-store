"use client";

import { useCallback, useEffect, useId, useState, type KeyboardEvent, type ReactNode } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/utils";
import { useDampedDrag } from "@/hooks/use-damped-drag";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";

// نمایش دکمهها از sm به بعد است؛ نباید display پایهای اینجا باشد وگرنه
// tailwind-merge کلاس hidden را حذف میکند.
const control =
  "size-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-text-muted shadow-sm transition-colors hover:bg-surface-secondary hover:text-foreground disabled:cursor-default disabled:opacity-40 disabled:hover:bg-surface disabled:hover:text-text-muted";

export interface CarouselSlide {
  key: string;
  /** برچسب قابل دسترس اسلاید؛ از ترجمه میآید. */
  label: string;
  content: ReactNode;
}

export interface CarouselProps {
  dir: "rtl" | "ltr";
  /** برچسب ناحیهٔ اسلایدر؛ از ترجمه میآید. */
  label: string;
  slides: CarouselSlide[];
  slideClassName: string;
  contentClassName?: string;
  /** اگر هر دو برچسب دکمه داده شوند، فلشها نشان داده میشوند. */
  previousLabel?: string;
  nextLabel?: string;
  /** توضیح پنهان کیبورد، مثل اسلایدر برندها و مقالات. */
  hint?: string;
  /** برندها حلقهایاند و فلش ندارند. */
  loop?: boolean;
}

/**
 * اسلایدر مشترک محصولات، برندها و مقالات.
 *
 * فقط ساختار، رفتار کشش/فلش و دسترسپذیری را دارد؛ کاردها و متنها از بیرون
 * میآیند تا هر صفحهای همان ظاهر صفحهٔ اصلی را بدون کپی کردن Embla بدهد.
 */
export function Carousel({
  dir,
  label,
  slides,
  slideClassName,
  contentClassName = "flex touch-pan-y gap-3 sm:gap-4",
  previousLabel,
  nextLabel,
  hint,
  loop = false,
}: CarouselProps) {
  const hintId = useId();
  const [viewportRef, emblaApi] = useEmblaCarousel({
    align: "start",
    direction: dir,
    loop,
    duration: 25,
    containScroll: loop ? false : "trimSnaps",
    dragFree: true,
    breakpoints: {
      "(max-width: 639px)": { align: "center", containScroll: false },
    },
  });
  const [canScroll, setCanScroll] = useState({ prev: false, next: false });
  useDampedDrag(emblaApi);

  useEffect(() => {
    if (!emblaApi) return;
    const sync = () =>
      setCanScroll({ prev: emblaApi.canScrollPrev(), next: emblaApi.canScrollNext() });
    sync();
    emblaApi.on("select", sync).on("reInit", sync);
    return () => {
      emblaApi.off("select", sync).off("reInit", sync);
    };
  }, [emblaApi]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (!emblaApi) return;
      const nextKey = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
      const previousKey = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
      if (event.key === nextKey) {
        event.preventDefault();
        emblaApi.scrollNext();
      } else if (event.key === previousKey) {
        event.preventDefault();
        emblaApi.scrollPrev();
      }
    },
    [dir, emblaApi],
  );

  const showControls = Boolean(previousLabel && nextLabel);
  if (slides.length === 0) return null;

  return (
    <div dir={dir} className="min-w-0">
      {hint && (
        <p id={hintId} className="sr-only">
          {hint}
        </p>
      )}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        aria-describedby={hint ? hintId : undefined}
        className="relative min-w-0"
      >
        <div className="flex items-center gap-2">
          {showControls && (
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              aria-label={previousLabel}
              disabled={!canScroll.prev}
              className={cn("hidden sm:inline-flex", control, focusRing)}
            >
              <CaretLeft className="size-[1.15rem] rtl:rotate-180" weight="bold" aria-hidden />
            </button>
          )}

          <div
            ref={viewportRef}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className={cn("min-w-0 flex-1 overflow-hidden", focusRing)}
          >
            <div className={contentClassName}>
              {slides.map((slide) => (
                <div
                  key={slide.key}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={slide.label}
                  className={slideClassName}
                >
                  {slide.content}
                </div>
              ))}
            </div>
          </div>

          {showControls && (
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              aria-label={nextLabel}
              disabled={!canScroll.next}
              className={cn("hidden sm:inline-flex", control, focusRing)}
            >
              <CaretRight className="size-[1.15rem] rtl:rotate-180" weight="bold" aria-hidden />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
