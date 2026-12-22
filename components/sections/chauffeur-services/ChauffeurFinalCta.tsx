"use client";

import styled from "styled-components";
import { trackWhatsAppClick } from "../../../lib/tracking";
import { FULL_DAY_HOURS } from "../../../lib/serviceHours";
import { PAYMENT_BADGE } from "../../../lib/vehicleTrustBadges";

import { useT } from "../../../lib/i18n/LocaleContext";
type Props = {
  title: string;
  /** English name for tracking when title is translated. */
  trackName?: string;
  whatsappLink: string;
};

const FinalCta = styled.section`
  padding: 84px 0;
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primary} 0%, ${({ theme }) => theme.colors.primaryDark} 100%);
`;

const FinalCtaInner = styled.div`
  max-width: 820px;
  margin: 0 auto;
  text-align: center;
`;

const FinalCtaTitle = styled.h2`
  margin: 0 0 14px;
  color: white;
  font-size: 2.1rem;
  line-height: 1.1;
`;

const FinalCtaText = styled.p`
  margin: 0 auto 24px;
  max-width: 700px;
  color: rgba(255, 255, 255, 0.86);
  line-height: 1.85;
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

const PayBadge = styled.p`
  display: inline-flex;
  flex-direction: column;
  gap: 2px;
  margin: 20px auto 0;
  padding: 10px 16px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.colors.gold}4D;
  background: ${({ theme }) => theme.colors.primaryDark};
  color: ${({ theme }) => theme.colors.cream};
  font-size: 0.82rem;
  line-height: 1.4;

  strong {
    font-size: 0.9rem;
  }

  span {
    opacity: 0.85;
  }
`;

export default function ChauffeurFinalCta({ title, trackName, whatsappLink }: Props) {
  const tt = useT();
  return (
    <FinalCta>
      <FinalCtaInner>
        <FinalCtaTitle>{tt("ChauffeurFinalCta.ready-to-book")}{" "}{title}?</FinalCtaTitle>
        <FinalCtaText>
          {tt("ChauffeurFinalCta.every-booking-is-private-and", { hours: FULL_DAY_HOURS })}</FinalCtaText>

        <PrimaryButton
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackWhatsAppClick({
              source: "chauffeur_final_cta",
              label: "Book on WhatsApp",
              vehicle: trackName ?? title,
            })
          }
        >
          {tt("ChauffeurFinalCta.check-availability-on-whatsapp")}</PrimaryButton>

        <div>
          <PayBadge>
            <strong>{PAYMENT_BADGE(tt).title}</strong>
            <span>{PAYMENT_BADGE(tt).subtitle}</span>
          </PayBadge>
        </div>
      </FinalCtaInner>
    </FinalCta>
  );
}