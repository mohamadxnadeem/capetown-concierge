"use client";

import Button from "../../common/Button";
import { trackWhatsAppClick } from "../../../lib/tracking";
import { Anchor, Container, StyledLink, whatsappLink } from "./shared";
import styled from "styled-components";
import { blackHeroEyebrow, blackHeroPadding, blackHeroSurface } from "../../common/blackHero";

import { useT } from "../../../lib/i18n/LocaleContext";
const Hero = styled.section`
  ${blackHeroSurface}
  ${blackHeroPadding}
`;

const HeroInner = styled.div`
  max-width: 860px;
`;

const Eyebrow = styled.div`
  ${blackHeroEyebrow}
`;

const HeroTitle = styled.h1`
  margin: 0 0 16px;
  color: white;
  font-size: 2.5rem;
  line-height: 1.02;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    font-size: 4rem;
  }
`;

const HeroText = styled.p`
  margin: 0 0 26px;
  color: rgba(255, 255, 255, 0.88);
  line-height: 1.9;
  font-size: 1.02rem;
  max-width: 780px;
`;

const HeroButtons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
`;

export default function ActivitiesHero() {
  const tt = useT();
  return (
    <Hero>
      <Container>
        <HeroInner>
          <Eyebrow>{tt("ActivitiesHero.cape-town-travel-guide")}</Eyebrow>
          <HeroTitle>{tt("ActivitiesHero.best-activities-to-do-in")}</HeroTitle>
          <HeroText>
            {tt("ActivitiesHero.from-table-mountain-and-cape")}</HeroText>

          <HeroButtons>
            <Anchor
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackWhatsAppClick({
                  source: "best_activities_hero",
                  label: "Plan My Cape Town Itinerary",
                })
              }
            >
              <Button as="span">{tt("ActivitiesHero.plan-my-cape-town-itinerary")}</Button>
            </Anchor>

            {/* <StyledLink href="/tours">
              <Button as="span" $variant="secondary">
                Explore Private Tours
              </Button>
            </StyledLink> */}
          </HeroButtons>
        </HeroInner>
      </Container>
    </Hero>
  );
}