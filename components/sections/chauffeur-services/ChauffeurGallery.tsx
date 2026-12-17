"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import styled, { css, keyframes } from "styled-components";
import { CarPhoto } from "./types";
import SmartImage from "../../common/SmartImage";

import { useT } from "../../../lib/i18n/LocaleContext";
type Props = {
  images: CarPhoto[];
  title?: string;
  /** Vehicle name, used for image alt text only. */
  altName?: string;
};

const softFadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const FRAME_RATIO = 3 / 2;
const MAX_CROP = 0.15;
const CROSSFADE_MS = 450;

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
`;

const MainImageFrame = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 2;
  overflow: hidden;
`;

/* The photo being shown. It fades in over the previous photo, so there is no dip to a solid colour. */
const ActiveImageLayer = styled.div<{ $animate: boolean }>`
  position: absolute;
  inset: 0;
  background: #eef2f0;
  ${({ $animate }) =>
    $animate
      ? css`
          animation: ${softFadeIn} ${CROSSFADE_MS}ms ease both;
        `
      : ""}

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

/* The photo that was showing, kept underneath while the new one fades in. */
const PreviousImageLayer = styled.div`
  position: absolute;
  inset: 0;
  background: #eef2f0;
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
  z-index: 1;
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
  z-index: 3;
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
  z-index: 3;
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
`;

const ThumbnailRow = styled.div`
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 92px;
  gap: 12px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: none;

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
  outline: ${({ $active, theme }) =>
    $active ? `2px solid ${theme.colors.primary}` : "1px solid transparent"};
  opacity: ${({ $active }) => ($active ? 1 : 0.88)};

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    height: 88px;
  }
`;

type PhotoProps = {
  src: string;
  alt: string;
  size?: Size;
  priority?: boolean;
  onSize: (src: string, size: Size) => void;
};

/**
 * One photo in the 3:2 frame. Cover when the crop is small, otherwise the whole photo
 * over a blurred copy of itself. Until the size is known it is covered, and the image
 * stays hidden by SmartImage's own fade-in, so the frame never shifts.
 */
function MainPhoto({ src, alt, size, priority, onSize }: PhotoProps) {
  const showWhole = size ? coverCrop(size) > MAX_CROP : false;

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
      <SmartImage
        src={src}
        objectFit={showWhole ? "contain" : "cover"}
        objectPosition="center"
        alt={alt}
        priority={priority}
        sizes="(max-width: 1200px) 100vw, 60vw"
        transparent={showWhole}
        onNaturalSize={(natural) => onSize(src, natural)}
      />
    </ImageLayer>
  );
}

export default function ChauffeurGallery({ images, title = "Vehicle Gallery", altName = "Luxury vehicle" }: Props) {
  const tt = useT();
  const galleryImages = useMemo(
    () => [...images].sort((a, b) => (a.order || 0) - (b.order || 0)),
    [images]
  );

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState<number | null>(null);
  const [sizes, setSizes] = useState<Record<string, Size>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  if (!galleryImages.length) return null;

  const rememberSize = (src: string, size: Size) =>
    setSizes((prev) => (prev[src] ? prev : { ...prev, [src]: size }));

  const goTo = (next: number) => {
    if (next === activeImageIndex) return;
    setPreviousIndex(activeImageIndex);
    setActiveImageIndex(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPreviousIndex(null), CROSSFADE_MS);
  };

  const activeImage = galleryImages[activeImageIndex]?.cover_photos;
  const previousImage = previousIndex !== null ? galleryImages[previousIndex]?.cover_photos : undefined;

  const goPrev = () => goTo(activeImageIndex === 0 ? galleryImages.length - 1 : activeImageIndex - 1);
  const goNext = () => goTo(activeImageIndex === galleryImages.length - 1 ? 0 : activeImageIndex + 1);

  return (
    <GalleryWrap>
      <Title>{title}</Title>

      <MainStage>
        <MainImageFrame>
          <Counter>
            {activeImageIndex + 1} / {galleryImages.length}
          </Counter>

          {galleryImages.length > 1 && (
            <>
              <NavButton type="button" $left onClick={goPrev} aria-label={tt("ChauffeurGallery.previous-image")}>
                ←
              </NavButton>
              <NavButton type="button" $right onClick={goNext} aria-label={tt("ChauffeurGallery.next-image")}>
                →
              </NavButton>
            </>
          )}

          {previousImage && previousImage !== activeImage && (
            <PreviousImageLayer aria-hidden="true">
              <MainPhoto
                key={previousImage}
                src={previousImage}
                alt=""
                size={sizes[previousImage]}
                onSize={rememberSize}
              />
            </PreviousImageLayer>
          )}

          <ActiveImageLayer key={activeImage} $animate={previousIndex !== null}>
            {activeImage && (
              <MainPhoto
                src={activeImage}
                alt={tt("ChauffeurGallery.chauffeur-cape-town-photo", { altName, v: activeImageIndex + 1 })}
                size={sizes[activeImage]}
                priority={activeImageIndex === 0}
                onSize={rememberSize}
              />
            )}
            <GalleryOverlay />
          </ActiveImageLayer>
        </MainImageFrame>
      </MainStage>

      {galleryImages.length > 1 && (
        <ThumbnailRow>
          {galleryImages.map((image, index) => (
            <ThumbButton
              key={image.id}
              type="button"
              $active={index === activeImageIndex}
              onClick={() => goTo(index)}
              aria-label={tt("ChauffeurGallery.show-image", { v: index + 1 })}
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
