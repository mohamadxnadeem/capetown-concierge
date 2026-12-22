"use client";

import type { ReactNode } from "react";
import styled from "styled-components";
import Money from "../../common/Money";

import { reviewerName } from "../../../lib/i18n/reviews";
import { useT } from "../../../lib/i18n/LocaleContext";
import { FULL_DAY_HOURS } from "../../../lib/serviceHours";
import { allEligibleReviews } from "../../../lib/googleReviews";

type Props = {
  /** Vehicle name, from getVehicleName(car). */
  title: string;
  seats?: number;
  luggage?: number;
  /** Day rate, from car.price with car.price_from as the fallback. */
  priceUsd?: number;
};

// The review excerpt is only shown if it is still in the review text in lib/googleReviews.json.
const REVIEW_ID = "2026-09-ashley-williams";
const REVIEW_EXCERPT = "it made the trip what it was";

function getReview() {
  const review = allEligibleReviews().find((r) => r.id === REVIEW_ID);
  if (!review || !review.text.toLowerCase().includes(REVIEW_EXCERPT)) return null;
  return review;
}

const Card = styled.div`
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 24px;
  box-shadow: ${({ theme }) => theme.shadows.soft};
`;

const CardInner = styled.div`
  padding: 28px;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: 34px;
  }
`;

const Title = styled.h2`
  margin: 0 0 12px;
  color: ${({ theme }) => theme.colors.heading};
  font-size: 1.95rem;
  line-height: 1.12;
`;

const Intro = styled.p`
  margin: 0 0 22px;
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 1.75;
`;

const Blocks = styled.div`
  display: grid;
  gap: 18px;
  margin-bottom: 24px;
`;

const Block = styled.div`
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
`;

const IconWrap = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.gold};
  border: 1px solid ${({ theme }) => theme.colors.gold};

  svg {
    width: 20px;
    height: 20px;
  }
`;

const BlockTitle = styled.h3`
  margin: 0 0 4px;
  color: ${({ theme }) => theme.colors.heading};
  font-size: 1.02rem;
  line-height: 1.3;
`;

const BlockText = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.95rem;
  line-height: 1.7;
`;

const RatePanel = styled.div`
  padding: 22px;
  border-radius: 20px;
  background: linear-gradient(
    135deg,
    rgba(11, 91, 51, 0.1) 0%,
    rgba(201, 169, 97, 0.14) 100%
  );
  border: 1px solid ${({ theme }) => theme.colors.gold};
`;

const RateName = styled.div`
  color: ${({ theme }) => theme.colors.heading};
  font-weight: 700;
  line-height: 1.3;
`;

const RatePrice = styled.div`
  margin: 6px 0 2px;
  color: ${({ theme }) => theme.colors.primary};
  font-size: 1.9rem;
  font-weight: 800;
  line-height: 1.15;
`;

const RateLine = styled.div`
  color: ${({ theme }) => theme.colors.text};
  font-size: 0.95rem;
  line-height: 1.7;
`;

const Review = styled.figure`
  margin: 20px 0 0;
  padding: 0 0 0 16px;
  border-left: 3px solid ${({ theme }) => theme.colors.gold};
`;

const ReviewQuote = styled.blockquote`
  margin: 0 0 6px;
  color: ${({ theme }) => theme.colors.heading};
  font-style: italic;
  line-height: 1.6;
`;

const ReviewBy = styled.figcaption`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.88rem;
`;

const Closing = styled.p`
  margin: 20px 0 0;
  color: ${({ theme }) => theme.colors.heading};
  font-weight: 600;
  line-height: 1.6;
`;

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const FamilyIcon = () => (
  <svg {...iconProps}>
    <circle cx="8" cy="7" r="2.5" />
    <circle cx="17" cy="9" r="2" />
    <path d="M3.5 19v-2.5A4.5 4.5 0 0 1 8 12a4.5 4.5 0 0 1 4.5 4.5V19" />
    <path d="M14.5 19v-1.5a3.5 3.5 0 0 1 3.5-3.5 3.5 3.5 0 0 1 3 3.5V19" />
  </svg>
);

const ExecutiveIcon = () => (
  <svg {...iconProps}>
    <rect x="3" y="8" width="18" height="12" rx="2" />
    <path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
    <path d="M3 13h18" />
  </svg>
);

const StayIcon = () => (
  <svg {...iconProps}>
    <rect x="3.5" y="5" width="17" height="15" rx="2" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
    <path d="m9 15 2 2 4-4" />
  </svg>
);

export default function ChauffeurQuickDetails({ title, seats, luggage, priceUsd }: Props) {
  const tt = useT();
  const review = getReview();

  const guests = seats && seats > 0
    ? tt(seats === 1 ? "ChauffeurQuickDetails.guest-one" : "ChauffeurQuickDetails.guest-many", { count: seats })
    : "";
  const bags = luggage && luggage > 0
    ? tt(luggage === 1 ? "ChauffeurQuickDetails.bag-one" : "ChauffeurQuickDetails.bag-many", { count: luggage })
    : "";
  const capacityItems = guests && bags
    ? tt("ChauffeurQuickDetails.and", { a: guests, b: bags })
    : guests || bags;
  const capacity = capacityItems ? tt("ChauffeurQuickDetails.up-to", { items: capacityItems }) : "";

  const blocks: { icon: ReactNode; title: string; text: string }[] = [
    {
      icon: <FamilyIcon />,
      title: tt(
        seats && seats >= 7
          ? "ChauffeurQuickDetails.family-group-title"
          : "ChauffeurQuickDetails.family-title"
      ),
      text: tt("ChauffeurQuickDetails.family-text"),
    },
    {
      icon: <ExecutiveIcon />,
      title: tt("ChauffeurQuickDetails.executives-title"),
      text: tt("ChauffeurQuickDetails.executives-text"),
    },
    {
      icon: <StayIcon />,
      title: tt("ChauffeurQuickDetails.stay-title"),
      text: tt("ChauffeurQuickDetails.stay-text"),
    },
  ];

  return (
    <Card>
      <CardInner>
        <Title>{tt("ChauffeurQuickDetails.title")}</Title>
        <Intro>{tt("ChauffeurQuickDetails.intro")}</Intro>

        <Blocks>
          {blocks.map((block) => (
            <Block key={block.title}>
              <IconWrap>{block.icon}</IconWrap>
              <div>
                <BlockTitle>{block.title}</BlockTitle>
                <BlockText>{block.text}</BlockText>
              </div>
            </Block>
          ))}
        </Blocks>

        <RatePanel>
          {title ? <RateName>{title}</RateName> : null}
          {priceUsd ? (
            <RatePrice>
              <Money usd={priceUsd} prefix="" suffix="" />
            </RatePrice>
          ) : null}
          {priceUsd ? (
            <RateLine>{tt("ChauffeurQuickDetails.per-vehicle-up-to-hours", { hours: FULL_DAY_HOURS })}</RateLine>
          ) : null}
          {capacity ? <RateLine>{capacity}</RateLine> : null}
          <RateLine>{tt("ChauffeurQuickDetails.fuel-included")}</RateLine>
        </RatePanel>

        {review ? (
          <Review>
            <ReviewQuote dir={tt.locale === "en" ? "ltr" : undefined}>{`“…${tt.locale === "en" ? REVIEW_EXCERPT : tt("ChauffeurQuickDetails.review-excerpt")}.”`}</ReviewQuote>
            <ReviewBy>
              {reviewerName(tt.locale, review.reviewer_name)}, {tt("ChauffeurQuickDetails.review-source")}
            </ReviewBy>
          </Review>
        ) : null}

        <Closing>{tt("ChauffeurQuickDetails.closing")}</Closing>
      </CardInner>
    </Card>
  );
}
