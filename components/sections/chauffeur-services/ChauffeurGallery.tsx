"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import styled, { css } from "styled-components";
import { CarPhoto } from "./types";
import SmartImage from "../../common/SmartImage";

import { useT } from "../../../lib/i18n/LocaleContext";
type Props = {
  images: CarPhoto[];
  title?: string;
  /** Vehicle name, used for image alt text only. */
  altName?: string;
};

const FRAME_RATIO = 3 / 2;
const MAX_CROP = 0.15;
const SWIPE_MIN_PX = 40;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
/* How long a photo that has been replaced stays in the DOM, so it can finish easing out. */
const LEAVE_CLEANUP_MS = 1400;

type Size = { width: number; height: number };

/** Share of the photo that object-fit: cover would cut off in a 3:2 frame. */
function coverCrop({ width, height }: Size) {
  const ratio = width / height;
  return 1 - Math.min(ratio / FRAME_RATIO, FRAME_RATIO / ratio);
}

const GalleryWrap = styled.div`
  display: grid;
  gap: 16px;
`;

const Title = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.colors.heading};
  font-size: 1.95rem;
  line-height: 1.12;
`;

const MainStage = styled.div`
  position: relative;
  border-radius: 24px;
  overflow: hidden;
  background: #eef2f0;
  box-shadow: ${({ theme }) => theme.shadows.card};

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 3px;
  }
`;

const MainImageFrame = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 2;
  overflow: hidden;
  /* Vertical scrolling stays native, horizontal swipes are ours. */
  touch-action: pan-y;
`;

type SlideState = "hidden" | "pre" | "active" | "leaving";

/*
 * One photo in the stack. Only opacity and transform change, so it stays on the GPU.
 * hidden: loaded in the background, not visible. pre: the start pose of an incoming photo
 * (slightly enlarged, nudged in the travel direction). active: settled. leaving: the
 * outgoing photo. It stays fully opaque until the new photo is nearly in, so the stage never dips.
 */
const Slide = styled.div<{ $state: SlideState; $dir: 1 | -1 }>`
  position: absolute;
  inset: 0;
  pointer-events: none;
  will-change: opacity, transform;
  ${({ $state, $dir }) => {
    switch ($state) {
      case "pre":
        return css`
          z-index: 2;
          opacity: 0;
          transform: translate3d(${$dir * 2.5}%, 0, 0) scale(1.04);
          transition: none;
        `;
      case "active":
        return css`
          z-index: 2;
          opacity: 1;
          transform: translate3d(0, 0, 0) scale(1);
          transition: opacity 850ms ${EASE}, transform 1100ms ${EASE};
        `;
      case "leaving":
        return css`
          z-index: 1;
          opacity: 0;
          transform: translate3d(${$dir * -1.5}%, 0, 0) scale(1.01);
          transition: opacity 400ms ease 450ms, transform 1000ms ${EASE};
        `;
      default:
        return css`
          z-index: 0;
          opacity: 0;
          visibility: hidden;
          transform: translate3d(0, 0, 0) scale(1.04);
          transition: none;
        `;
    }
  }}

  @media (prefers-reduced-motion: reduce) {
    transform: none;
    ${({ $state }) =>
      $state === "active"
        ? "transition: opacity 250ms linear;"
        : $state === "leaving"
          ? "transition: opacity 150ms linear 150ms;"
          : ""}
  }
`;

/* The photo fades in softly once loaded, so a slow first load never flashes a half drawn image. */
const ImageFade = styled.div<{ $loaded: boolean }>`
  position: absolute;
  inset: 0;
  opacity: ${({ $loaded }) => ($loaded ? 1 : 0)};
  transition: opacity 400ms ease;
`;

const ImageLayer = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
`;

/* Decorative blurred, enlarged copy of the same photo. Fills the frame when the whole photo is shown. */
const BlurBackdrop = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;

  img {
    object-fit: cover;
    filter: blur(28px);
    transform: scale(1.15);
  }

  &::after {
    content: "";
    position: absolute;
    inset: 0;
    background: rgba(255, 255, 255, 0.22);
  }
`;

const GalleryOverlay = styled.div`
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
  background: linear-gradient(
    180deg,
    rgba(0, 0, 0, 0.06) 0%,
    rgba(0, 0, 0, 0) 24%,
    rgba(0, 0, 0, 0.04) 100%
  );
`;

const Counter = styled.div`
  position: absolute;
  top: 18px;
  right: 18px;
  z-index: 6;
  min-height: 38px;
  padding: 0 14px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.62);
  color: white;
  backdrop-filter: blur(10px);
  font-size: 0.88rem;
  font-weight: 700;
`;

const NavButton = styled.button<{ $left?: boolean; $right?: boolean }>`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  ${({ $left }) => ($left ? "left: 18px;" : "")}
  ${({ $right }) => ($right ? "right: 18px;" : "")}
  z-index: 6;
  width: 46px;
  height: 46px;
  border: none;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.9);
  color: ${({ theme }) => theme.colors.heading};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: ${({ theme }) => theme.shadows.soft};
  transition: background 300ms ${EASE}, transform 300ms ${EASE}, box-shadow 300ms ${EASE};

  @media (hover: hover) {
    &:hover {
      background: #fff;
      transform: translateY(-50%) scale(1.06);
    }
  }

  &:active {
    transform: translateY(-50%) scale(0.94);
    transition-duration: 120ms;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:hover,
    &:active {
      transform: translateY(-50%);
    }
  }
`;

const ThumbnailRow = styled.div`
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 92px;
  gap: 12px;
  overflow-x: auto;
  padding: 4px 4px 6px;
  scrollbar-width: none;
  position: relative;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-auto-columns: 108px;
  }
`;

const ThumbButton = styled.button<{ $active: boolean }>`
  position: relative;
  width: 100%;
  height: 76px;
  border: none;
  padding: 0;
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  background: #eef2f0;
  box-shadow: ${({ theme, $active }) =>
    $active ? theme.shadows.card : theme.shadows.soft};
  outline: 2px solid ${({ $active, theme }) => ($active ? theme.colors.primary : "transparent")};
  outline-offset: 0;
  opacity: ${({ $active }) => ($active ? 1 : 0.75)};
  transform: scale(${({ $active }) => ($active ? 1 : 0.97)});
  transition: opacity 400ms ${EASE}, transform 400ms ${EASE}, outline-color 400ms ${EASE}, box-shadow 400ms ${EASE};

  @media (hover: hover) {
    &:hover {
      opacity: 1;
    }
  }

  &:focus-visible {
    outline-color: ${({ theme }) => theme.colors.primary};
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: opacity 200ms linear, outline-color 200ms linear;
    transform: none;
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    height: 88px;
  }
`;

type PhotoProps = {
  src: string;
  alt: string;
  size?: Size;
  loaded: boolean;
  priority?: boolean;
  eager?: boolean;
  onLoaded: (src: string, size?: Size) => void;
};

/**
 * One photo in the 3:2 frame. Cover when the crop is small, otherwise the whole photo
 * over a blurred copy of itself. The photo stays invisible until loaded, so the frame never shifts.
 */
function MainPhoto({ src, alt, size, loaded, priority, eager, onLoaded }: PhotoProps) {
  const showWhole = size ? coverCrop(size) > MAX_CROP : false;

  const finish = (img: HTMLImageElement, ok: boolean) => {
    const natural = ok && img.naturalWidth && img.naturalHeight
      ? { width: img.naturalWidth, height: img.naturalHeight }
      : undefined;
    /* Wait for the decode, so the swap never stalls on the main thread. */
    if (ok && typeof img.decode === "function") {
      img.decode().then(() => onLoaded(src, natural), () => onLoaded(src, natural));
    } else {
      onLoaded(src, natural);
    }
  };

  return (
    <ImageLayer>
      {showWhole && (
        <BlurBackdrop aria-hidden="true">
          <Image
            src={src}
            alt=""
            aria-hidden="true"
            fill
            sizes="96px"
            quality={75}
            loading="lazy"
          />
        </BlurBackdrop>
      )}
      <ImageFade $loaded={loaded}>
        <Image
          ref={(img) => {
            /* Already in the cache before React attached its load handler. */
            if (img && !loaded && img.complete && img.naturalWidth) finish(img, true);
          }}
          src={src}
          alt={alt}
          aria-hidden={alt ? undefined : true}
          fill
          priority={priority}
          loading={priority ? undefined : eager ? "eager" : undefined}
          sizes="(max-width: 1200px) 100vw, 60vw"
          style={{ objectFit: showWhole ? "contain" : "cover", objectPosition: "center" }}
          onLoad={(event) => finish(event.currentTarget, true)}
          onError={(event) => finish(event.currentTarget, false)}
        />
      </ImageFade>
    </ImageLayer>
  );
}

export default function ChauffeurGallery({ images, title = "Vehicle Gallery", altName = "Luxury vehicle" }: Props) {
  const tt = useT();
  const galleryImages = useMemo(
    () => [...images].sort((a, b) => (a.order || 0) - (b.order || 0)),
    [images]
  );
  const count = galleryImages.length;

  /* active: the latest choice (counter, thumbnails). shown: the photo on stage. They differ only while the new photo loads. */
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0);
  const [leaving, setLeaving] = useState<number[]>([]);
  const [preIdx, setPreIdx] = useState<number | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);
  const [sizes, setSizes] = useState<Record<string, Size>>({});
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});

  const activeRef = useRef(0);
  const shownRef = useRef(0);
  const leavingRef = useRef<number[]>([]);
  const loadedRef = useRef<Record<string, boolean>>({});
  const cleanupTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafId = useRef<number | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const rowRef = useRef<HTMLDivElement | null>(null);

  const srcOf = useCallback((index: number) => galleryImages[index]?.cover_photos, [galleryImages]);

  useEffect(() => () => {
    if (cleanupTimer.current) clearTimeout(cleanupTimer.current);
    if (rafId.current !== null) cancelAnimationFrame(rafId.current);
  }, []);

  /* Keep the active thumbnail in view, scrolling the strip only (never the page). */
  useEffect(() => {
    const row = rowRef.current;
    const thumb = row?.children[active] as HTMLElement | undefined;
    if (!row || !thumb) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollTo({
      left: thumb.offsetLeft - (row.clientWidth - thumb.clientWidth) / 2,
      behavior: reduce ? "auto" : "smooth",
    });
  }, [active]);

  /* Put a loaded photo on stage. The old photo moves to "leaving" and keeps showing until the new one is nearly in. */
  const commit = (index: number, direction: 1 | -1) => {
    const previous = shownRef.current;
    if (index === previous) return;
    const wasLeaving = leavingRef.current.includes(index);
    leavingRef.current = [...leavingRef.current.filter((i) => i !== index && i !== previous), previous];
    shownRef.current = index;
    setDir(direction);
    setLeaving(leavingRef.current);
    setShown(index);
    /* A photo still easing out is already visible, so it just turns around instead of restarting. */
    setPreIdx(wasLeaving ? null : index);
    if (rafId.current !== null) cancelAnimationFrame(rafId.current);
    rafId.current = requestAnimationFrame(() => {
      rafId.current = requestAnimationFrame(() => {
        rafId.current = null;
        setPreIdx(null);
      });
    });
    if (cleanupTimer.current) clearTimeout(cleanupTimer.current);
    cleanupTimer.current = setTimeout(() => {
      leavingRef.current = [];
      setLeaving([]);
    }, LEAVE_CLEANUP_MS);
  };

  const dirRef = useRef<1 | -1>(1);

  const handleLoaded = (src: string, size?: Size) => {
    if (size) setSizes((prev) => (prev[src] ? prev : { ...prev, [src]: size }));
    if (!loadedRef.current[src]) {
      loadedRef.current = { ...loadedRef.current, [src]: true };
      setLoaded(loadedRef.current);
    }
    /* The photo the visitor is waiting for has arrived. */
    if (src === srcOf(activeRef.current) && activeRef.current !== shownRef.current) {
      commit(activeRef.current, dirRef.current);
    }
  };

  if (!count) return null;

  const goTo = (next: number, direction?: 1 | -1) => {
    if (next === activeRef.current) return;
    const d = direction ?? (next > activeRef.current ? 1 : -1);
    activeRef.current = next;
    dirRef.current = d;
    setActive(next);
    const src = srcOf(next);
    /* Already preloaded: go straight away. Otherwise it starts loading now and commits in handleLoaded. */
    if (!src || loadedRef.current[src] || next === shownRef.current) commit(next, d);
  };

  const goPrev = () => goTo((activeRef.current - 1 + count) % count, -1);
  const goNext = () => goTo((activeRef.current + 1) % count, 1);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (count < 2 || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    }
  };

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse") return;
    touchStart.current = { x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event: React.PointerEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || count < 2) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    if (dx < 0) goNext();
    else goPrev();
  };

  /* The photos to keep in the DOM: on stage, easing out, being waited for, and the two neighbours, preloaded once the first photo is in. */
  const firstSrc = srcOf(shown);
  const preload = firstSrc && loaded[firstSrc] && count > 1
    ? [(active + 1) % count, (active - 1 + count) % count]
    : [];
  const renderSet = Array.from(new Set([shown, ...leaving, active, ...preload]));

  const slideState = (index: number): SlideState => {
    if (index === shown) return preIdx === index ? "pre" : "active";
    if (leaving.includes(index)) return "leaving";
    return "hidden";
  };

  return (
    <GalleryWrap onKeyDown={onKeyDown}>
      <Title>{title}</Title>

      <MainStage
        tabIndex={count > 1 ? 0 : undefined}
        role="group"
        aria-roledescription="carousel"
        aria-label={title}
      >
        <MainImageFrame
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            touchStart.current = null;
          }}
        >
          <Counter>
            {active + 1} / {count}
          </Counter>

          {count > 1 && (
            <>
              <NavButton type="button" $left onClick={goPrev} aria-label={tt("ChauffeurGallery.previous-image")}>
                ←
              </NavButton>
              <NavButton type="button" $right onClick={goNext} aria-label={tt("ChauffeurGallery.next-image")}>
                →
              </NavButton>
            </>
          )}

          {renderSet.map((index) => {
            const src = srcOf(index);
            if (!src) return null;
            const state = slideState(index);
            const isShown = index === shown;
            return (
              <Slide key={src} $state={state} $dir={dir} aria-hidden={isShown ? undefined : true}>
                <MainPhoto
                  src={src}
                  alt={isShown ? tt("ChauffeurGallery.chauffeur-cape-town-photo", { altName, v: index + 1 }) : ""}
                  size={sizes[src]}
                  loaded={!!loaded[src]}
                  priority={index === 0}
                  eager
                  onLoaded={handleLoaded}
                />
              </Slide>
            );
          })}
          <GalleryOverlay />
        </MainImageFrame>
      </MainStage>

      {count > 1 && (
        <ThumbnailRow ref={rowRef}>
          {galleryImages.map((image, index) => (
            <ThumbButton
              key={image.id}
              type="button"
              $active={index === active}
              onClick={() => goTo(index)}
              aria-label={tt("ChauffeurGallery.show-image", { v: index + 1 })}
              aria-current={index === active ? "true" : undefined}
            >
              {image.cover_photos && (
                <SmartImage
                  src={image.cover_photos}
                  objectFit="cover"
                  alt={tt("ChauffeurGallery.chauffeur-cape-town-photo", { altName, v: index + 1 })}
                  sizes="108px"
                />
              )}
            </ThumbButton>
          ))}
        </ThumbnailRow>
      )}
    </GalleryWrap>
  );
}
