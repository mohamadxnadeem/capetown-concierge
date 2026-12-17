"use client";

import { useMemo, useState } from "react";
import styled, { keyframes } from "styled-components";
import { CarPhoto } from "./types";
import SmartImage from "../../common/SmartImage";

import { useT } from "../../../lib/i18n/LocaleContext";
type Props = {
  images: CarPhoto[];
  title?: string;
  /** Vehicle name, used for image alt text only. */
  altName?: string;
};

const fadeFromBlack = keyframes`
  0% { opacity: 0; }
  35% { opacity: 0; }
  100% { opacity: 1; }
`;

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
  background: #000;
  box-shadow: ${({ theme }) => theme.shadows.card};
`;

const MainImageFrame = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 2;
  max-height: 620px;
  overflow: hidden;
`;

const ActiveImageLayer = styled.div`
  position: absolute;
  inset: 0;
  animation: ${fadeFromBlack} 0.9s ease;
`;

const ImageLayer = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
`;

/* Show the whole car: no cropping or zoom, black fills any spare space. */
const FullImage = styled(SmartImage)`
  background: #000;
`;

const GalleryOverlay = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(
    180deg,
    rgba(0, 0, 0, 0.14) 0%,
    rgba(0, 0, 0, 0.02) 24%,
    rgba(0, 0, 0, 0.08) 100%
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
  background: #000;
  box-shadow: ${({ theme, $active }) =>
    $active ? theme.shadows.card : theme.shadows.soft};
  outline: ${({ $active, theme }) =>
    $active ? `2px solid ${theme.colors.primary}` : "1px solid transparent"};
  opacity: ${({ $active }) => ($active ? 1 : 0.88)};

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    height: 88px;
  }
`;

export default function ChauffeurGallery({ images, title = "Vehicle Gallery", altName = "Luxury vehicle" }: Props) {
  const tt = useT();
  const galleryImages = useMemo(
    () => [...images].sort((a, b) => (a.order || 0) - (b.order || 0)),
    [images]
  );

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  if (!galleryImages.length) return null;

  const activeImage = galleryImages[activeImageIndex]?.cover_photos;

  const goPrev = () => {
    setActiveImageIndex((prev) =>
      prev === 0 ? galleryImages.length - 1 : prev - 1
    );
  };

  const goNext = () => {
    setActiveImageIndex((prev) =>
      prev === galleryImages.length - 1 ? 0 : prev + 1
    );
  };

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

          <ActiveImageLayer key={activeImage}>
            <ImageLayer>
              {activeImage && (
                <FullImage
                  src={activeImage}
                  objectFit="contain"
                  alt={tt("ChauffeurGallery.chauffeur-cape-town-photo", { altName, v: activeImageIndex + 1 })}
                  priority
                  sizes="(max-width: 1200px) 100vw, 60vw"
                />
              )}
            </ImageLayer>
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
              onClick={() => setActiveImageIndex(index)}
              aria-label={tt("ChauffeurGallery.show-image", { v: index + 1 })}
            >
              {image.cover_photos && (
                <FullImage
                  src={image.cover_photos}
                  objectFit="contain"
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