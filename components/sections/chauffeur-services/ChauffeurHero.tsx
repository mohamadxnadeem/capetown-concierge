"use client";

import Link from "next/link";
import styled from "styled-components";
import Container from "../../common/Container";
import { trackWhatsAppClick } from "../../../lib/tracking";
import Money from "../../common/Money";

import { useT, useTl } from "../../../lib/i18n/LocaleContext";
type Props = {
  title: string;
  /** English name for tracking when title is translated. */
  trackName?: string;
  description: string;
  vehicleType?: string;
  seats?: number;
  luggage?: number;
  priceUsd?: number;
  image?: string;
  images?: string[];
  whatsappLink: string;
};

const Hero = styled.section`
  position: relative;
  padding: 120px 0 90px;
  /* Plain dark luxury backdrop (no photos) so the heading and text stand out. */
  background:
    radial-gradient(ellipse at 85% 0%, rgba(201, 169, 110, 0.14), transparent 55%),
    radial-gradient(ellipse at 0% 100%, rgba(255, 255, 255, 0.04), transparent 50%),
    linear-gradient(180deg, #0b0b0c 0%, #050505 100%);
  border-bottom: 1px solid rgba(201, 169, 110, 0.25);
  overflow: hidden;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: 150px 0 110px;
  }
`;

const HeroContent = styled.div`
  position: relative;
  z-index: 2;
`;

const HeroInner = styled.div`
  max-width: 820px;
`;

const Eyebrow = styled.div`
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  padding: 0 12px;
  border-radius: 999px;
  background: rgba(201, 169, 110, 0.1);
  border: 1px solid rgba(201, 169, 110, 0.35);
  color: #d9bf8c;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 16px;
`;

const HeroTitle = styled.p`
  margin: 0 0 16px;
  color: white;
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.03;
  letter-spacing: -0.01em;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    font-size: 4rem;
  }
`;

const HeroText = styled.p`
  margin: 0 0 24px;
  color: rgba(255, 255, 255, 0.88);
  font-size: 1.05rem;
  line-height: 1.85;
  max-width: 760px;
`;

const HeroMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`;

const HeroMetaItem = styled.div`
  min-height: 42px;
  display: inline-flex;
  align-items: center;
  padding: 0 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: white;
  font-size: 0.9rem;
  font-weight: 700;
`;

const HeroButtons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 28px;
`;

const PrimaryButton = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 50px;
  padding: 0 22px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  font-weight: 700;
  text-decoration: none;
  box-shadow: ${({ theme }) => theme.shadows.soft};
`;

export default function ChauffeurHero({
  title,
  trackName,
  description,
  vehicleType,
  seats,
  luggage,
  priceUsd,
  whatsappLink,
}: Props) {
  const tt = useT();
  const tl = useTl();
  return (
    <Hero>
      <HeroContent>
        <Container>
          <HeroInner>
            <Eyebrow>{tt("ChauffeurHero.private-chauffeur-vehicle")}</Eyebrow>
            <HeroTitle>{title}</HeroTitle>
            <HeroText>{description}</HeroText>
            <HeroMeta>
              {vehicleType && <HeroMetaItem>{tl(vehicleType)}</HeroMetaItem>}
              {seats && <HeroMetaItem>{seats} {tt("ChauffeurHero.seats")}</HeroMetaItem>}
              {luggage && <HeroMetaItem>{luggage} {tt("ChauffeurHero.luggage")}</HeroMetaItem>}
              {priceUsd ? <HeroMetaItem><Money usd={priceUsd} /></HeroMetaItem> : null}
            </HeroMeta>
            <HeroButtons>
              <PrimaryButton
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackWhatsAppClick({
                    source: "chauffeur_hero",
                    label: "Book on WhatsApp",
                    vehicle: trackName ?? title,
                  })
                }
              >
                {tt("ChauffeurHero.check-availability-on-whatsapp")}</PrimaryButton>
            </HeroButtons>
          </HeroInner>
        </Container>
      </HeroContent>
    </Hero>
  );
}
