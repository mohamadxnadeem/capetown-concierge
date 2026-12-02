"use client";

import styled from "styled-components";
import Link from "next/link";
import Container from "./Container";
import GoogleRatingBadge from "./GoogleRatingBadge";
import { googleSummaryText } from "../../lib/googleReviews";
import { trackWhatsAppClick } from "../../lib/tracking";
import { buildWhatsAppLink, buildGeneralWhatsAppMessage } from "../../lib/whatsapp";
import { buildLocalizedGeneralMessage } from "../../lib/whatsapp";
import { useLocale, useLocalePath, useT } from "../../lib/i18n/LocaleContext";
import { brand } from "../../lib/brand";
import { GOOGLE_BUSINESS_PROFILE_URL } from "../../lib/seo";

const footerWhatsappLink = "https://wa.me/27636746131?text=Hi%2C+I%27d+like+to+book+a+luxury+chauffeur+or+private+tour+in+Cape+Town.+Please+assist.";

const Wrapper = styled.footer`
  background: #0a1a10;
  color: rgba(255, 255, 255, 0.75);
  padding: 56px 0 32px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
`;

const Grid = styled.div`
  display: grid;
  gap: 40px;
  margin-bottom: 48px;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: 2fr 1fr 1fr;
    gap: 48px;
  }
`;

const Brand = styled.div``;

const BrandName = styled.div`
  color: white;
  font-weight: 800;
  font-size: 1.15rem;
  margin-bottom: 10px;
`;

const BrandText = styled.p`
  margin: 0 0 22px;
  line-height: 1.8;
  font-size: 0.9rem;
  max-width: 340px;
`;

const WhatsAppButton = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 18px;
  border-radius: 12px;
  background: #25d366;
  color: white;
  font-weight: 700;
  font-size: 0.88rem;
  text-decoration: none;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  box-shadow: 0 4px 14px rgba(37, 211, 102, 0.3);

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 18px rgba(37, 211, 102, 0.4);
  }
`;

const Column = styled.div``;

const ColTitle = styled.div`
  color: white;
  font-weight: 700;
  font-size: 0.82rem;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  margin-bottom: 16px;
`;

const NavList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const NavItem = styled.li``;

const NavLink = styled(Link)`
  color: rgba(255, 255, 255, 0.65);
  text-decoration: none;
  font-size: 0.9rem;
  transition: color 0.15s ease;

  &:hover {
    color: white;
  }
`;

const ContactItem = styled.div`
  font-size: 0.9rem;
  line-height: 1.6;
  margin-bottom: 8px;
`;

const ContactLabel = styled.span`
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.78rem;
  display: block;
  margin-bottom: 2px;
`;

const TrustRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 32px;
  padding-bottom: 32px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
`;

const TrustBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.75);
  font-size: 0.82rem;
  font-weight: 600;
`;

const SocialRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 28px;
  padding-bottom: 28px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
`;

const SocialLabel = styled.span`
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.78rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  font-weight: 700;
  margin-right: 6px;
`;

const SocialLink = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.85);
  transition: background 0.2s ease, color 0.2s ease, transform 0.15s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.12);
    color: white;
    transform: translateY(-1px);
  }

  svg {
    width: 18px;
    height: 18px;
    fill: currentColor;
  }
`;

const GoogleReviewsLink = styled.a`
  display: inline-block;
  margin-bottom: 20px;
  color: #C6A664;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

const Bottom = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
`;

const Copyright = styled.p`
  margin: 0;
  font-size: 0.82rem;
  color: rgba(255, 255, 255, 0.35);
`;

const LegalLinks = styled.div`
  display: flex;
  gap: 18px;
`;

const LegalLink = styled(Link)`
  font-size: 0.82rem;
  color: rgba(255, 255, 255, 0.35);
  text-decoration: none;

  &:hover {
    color: rgba(255, 255, 255, 0.6);
  }
`;

const TELEGRAM_LINK = process.env.NEXT_PUBLIC_TELEGRAM_LINK || "";

export default function Footer() {
  const t = useT();
  const lp = useLocalePath();
  const locale = useLocale();
  const waLink =
    locale === "en" ? footerWhatsappLink : buildWhatsAppLink(buildLocalizedGeneralMessage(locale));
  return (
    <Wrapper>
      <Container>
        <Grid>
          <Brand>
            <BrandName>{brand.name}</BrandName>
            <BrandText>{t("footer.brandText")}</BrandText>
            <WhatsAppButton
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackWhatsAppClick({
                  source: "footer_whatsapp",
                  label: "WhatsApp Us",
                })
              }
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                <path d="M12 0C5.373 0 0 5.373 0 12c0 2.126.556 4.12 1.527 5.849L.057 23.535a.75.75 0 0 0 .928.928l5.701-1.476A11.942 11.942 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.713 9.713 0 0 1-4.93-1.343l-.355-.21-3.685.953.978-3.565-.229-.367A9.713 9.713 0 0 1 2.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z" />
              </svg>
              {t("footer.messageUs")}
            </WhatsAppButton>
            {locale === "ru" && TELEGRAM_LINK ? (
              <WhatsAppButton
                href={TELEGRAM_LINK}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  window.gtag?.("event", "telegram_click", { source: "footer_telegram" })
                }
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M21.9 4.3 18.7 19.5c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.5 13.3 1.8 11.8c-1-.3-1-1 .2-1.5L20.3 3.2c.9-.3 1.6.2 1.6 1.1z" />
                </svg>
                {t("header.telegram")}
              </WhatsAppButton>
            ) : null}
          </Brand>

          <Column>
            <ColTitle>{t("footer.services")}</ColTitle>
            <NavList>
              <NavItem><NavLink href={lp("/chauffeur-hire")}>{t("footer.chauffeurHire")}</NavLink></NavItem>
              <NavItem><NavLink href={lp("/tours")}>{t("footer.dayTours")}</NavLink></NavItem>
              <NavItem><NavLink href={lp("/airport-transfers-cape-town")}>{t("footer.airportTransfers")}</NavLink></NavItem>
              <NavItem><NavLink href={lp("/best-activities-to-do-in-cape-town")}>{t("footer.bestActivities")}</NavLink></NavItem>
              <NavItem><NavLink href={lp("/contact")}>{t("footer.contactUs")}</NavLink></NavItem>
              <NavItem><NavLink href={lp("/privacy")}>{t("footer.privacy")}</NavLink></NavItem>
            </NavList>
          </Column>

          <Column>
            <ColTitle>{t("footer.contact")}</ColTitle>
            <ContactItem>
              <ContactLabel>{t("footer.whatsappPhone")}</ContactLabel>
              {brand.phone}
            </ContactItem>
            <ContactItem>
              <ContactLabel>{t("footer.location")}</ContactLabel>
              {brand.address.locality}, {brand.address.region}
            </ContactItem>
            <ContactItem>
              <ContactLabel>{t("footer.availability")}</ContactLabel>
              {t("footer.availabilityValue")}
            </ContactItem>
            <ContactItem>
              <ContactLabel>{t("footer.responseTime")}</ContactLabel>
              {t("footer.responseValue")}
            </ContactItem>
          </Column>
        </Grid>

        <div style={{ marginBottom: "16px" }}>
          <GoogleRatingBadge />
        </div>

        <GoogleReviewsLink
          href={GOOGLE_BUSINESS_PROFILE_URL}
          target="_blank"
          rel="noopener"
        >
          {t("footer.readGoogleReviews")}
        </GoogleReviewsLink>

        {brand.social &&
        (brand.social.instagram ||
          brand.social.tiktok ||
          brand.social.facebook ||
          brand.social.youtube) ? (
          <SocialRow>
            <SocialLabel>{t("footer.followUs")}</SocialLabel>
            {brand.social.instagram ? (
              <SocialLink
                href={brand.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${brand.name} on Instagram`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12s.014 3.668.072 4.948c.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                </svg>
              </SocialLink>
            ) : null}
            {brand.social.tiktok ? (
              <SocialLink
                href={brand.social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${brand.name} on TikTok`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005.8 20.1a6.34 6.34 0 0010.86-4.43V8.68a8.16 8.16 0 004.77 1.52V6.75a4.85 4.85 0 01-1.84-.06z" />
                </svg>
              </SocialLink>
            ) : null}
            {brand.social.facebook ? (
              <SocialLink
                href={brand.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${brand.name} on Facebook`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </SocialLink>
            ) : null}
            {brand.social.youtube ? (
              <SocialLink
                href={brand.social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${brand.name} on YouTube`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.121 2.136c1.871.505 9.377.505 9.377.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </SocialLink>
            ) : null}
          </SocialRow>
        ) : null}

        <TrustRow>
          <TrustBadge>⭐ {googleSummaryText}</TrustBadge>
          <TrustBadge>✔ {t("footer.trustLicensed")}</TrustBadge>
          <TrustBadge>✔ {t("footer.trustPdp")}</TrustBadge>
          <TrustBadge>✔ {t("footer.trustPrivate")}</TrustBadge>
          <TrustBadge>✔ {t("footer.trustBased")}</TrustBadge>
        </TrustRow>

        <Bottom>
          <Copyright>
            © {new Date().getFullYear()} {brand.name}. {t("footer.rights")}
          </Copyright>
          <LegalLinks>
            <LegalLink href={lp("/contact")}>{t("footer.contact")}</LegalLink>
            <LegalLink href={lp("/cancellation-policy")}>{t("footer.cancellation")}</LegalLink>
            <LegalLink href={lp("/privacy")}>{t("footer.privacy")}</LegalLink>
          </LegalLinks>
        </Bottom>
      </Container>
    </Wrapper>
  );
}
