"use client";

import styled from "styled-components";
import { blackHeroEyebrow, blackHeroPadding, blackHeroSurface } from "../../common/blackHero";
import Button from "../../common/Button";
import {
  Anchor,
  Container,
  StyledLink,
  whatsappLink,
  ValueItem as BaseValueItem,
  ValueStrip as BaseValueStrip,
} from "./shared";
import { trackWhatsAppClick } from "../../../lib/tracking";

import { useT } from "../../../lib/i18n/LocaleContext";
const Hero = styled.section`
  ${blackHeroSurface}
  ${blackHeroPadding}
`;

const ValueStrip = styled(BaseValueStrip)`
  background: rgba(255, 255, 255, 0.04);
  border-color: rgba(255, 255, 255, 0.12);
`;

const ValueItem = styled(BaseValueItem)`
  background: rgba(255, 255, 255, 0.08);
  color: white;
`;

const HeroInner = styled.div`
  max-width: 920px;
`;

const Eyebrow = styled.div`
  ${blackHeroEyebrow}
`;

const Title = styled.h1`
  margin: 0 0 16px;
  color: white;
  font-size: 2.5rem;
  line-height: 1.02;
  max-width: 860px;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    font-size: 4rem;
  }
`;

const Description = styled.p`
  margin: 0 0 26px;
  color: rgba(255, 255, 255, 0.88);
  line-height: 1.9;
  font-size: 1.02rem;
  max-width: 800px;
`;

const ButtonRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
`;

export default function WineHero() {
  const tt = useT();
  return (
    <Hero>
      <Container>
        <HeroInner>
          <Eyebrow>{tt("WineHero.cape-winelands-guide")}</Eyebrow>

          <Title>{tt("WineHero.best-wine-farms-in-cape")}</Title>

          <Description>
            {tt("WineHero.discover-some-of-the-most")}</Description>

          <ButtonRow>
            <Anchor
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackWhatsAppClick({
                  source: "wine_hero",
                  label: "Plan My Private Wine Tour",
                })
              }
            >
              <Button as="span">{tt("WineHero.plan-my-private-wine-tour")}</Button>
            </Anchor>

            <StyledLink href={tt.path("/chauffeur-hire")}>
              <Button as="span" $variant="secondary">
                {tt("WineHero.chauffeur-hire-in-cape-town")}</Button>
            </StyledLink>
          </ButtonRow>

          <ValueStrip>
            <ValueItem>{tt("WineHero.private-chauffeur-service")}</ValueItem>
            <ValueItem>{tt("WineHero.flexible-wine-route")}</ValueItem>
            <ValueItem>{tt("WineHero.no-driving-stress")}</ValueItem>
            <ValueItem>{tt("WineHero.luxury-wine-estates")}</ValueItem>
            <ValueItem>{tt("WineHero.custom-itinerary")}</ValueItem>
          </ValueStrip>
        </HeroInner>
      </Container>
    </Hero>
  );
}