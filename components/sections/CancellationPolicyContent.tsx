"use client";

import styled from "styled-components";
import { brand } from "../../lib/brand";

import { useT } from "../../lib/i18n/LocaleContext";
const Wrapper = styled.main`
  background: ${({ theme }) => theme.colors.background};
  padding: 64px 20px 96px;
`;

const Article = styled.article`
  max-width: 760px;
  margin: 0 auto;
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 24px;
  box-shadow: ${({ theme }) => theme.shadows.soft};
  padding: 56px 48px;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 36px 24px;
    border-radius: 18px;
  }
`;

const Eyebrow = styled.p`
  margin: 0 0 12px;
  color: ${({ theme }) => theme.colors.primary};
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;

const Title = styled.h1`
  margin: 0 0 12px;
  color: ${({ theme }) => theme.colors.heading};
  font-size: 2.4rem;
  line-height: 1.15;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    font-size: 1.9rem;
  }
`;

const Updated = styled.p`
  margin: 0 0 32px;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.92rem;
`;

const Lead = styled.p`
  margin: 0 0 18px;
  color: ${({ theme }) => theme.colors.text};
  font-size: 1.02rem;
  line-height: 1.8;
`;

const SectionHeading = styled.h2`
  margin: 40px 0 14px;
  color: ${({ theme }) => theme.colors.heading};
  font-size: 1.35rem;
  line-height: 1.3;
`;

const Paragraph = styled.p`
  margin: 0 0 16px;
  color: ${({ theme }) => theme.colors.text};
  font-size: 1rem;
  line-height: 1.8;
`;

const List = styled.ul`
  margin: 0 0 16px;
  padding-left: 22px;
  color: ${({ theme }) => theme.colors.text};
  font-size: 1rem;
  line-height: 1.8;

  li {
    margin-bottom: 6px;
  }
`;

const ContactBlock = styled.div`
  margin-top: 12px;
  padding: 20px 22px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.background};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text};
  font-size: 0.98rem;
  line-height: 1.8;

  a {
    color: ${({ theme }) => theme.colors.primary};
    font-weight: 600;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
`;

export default function CancellationPolicyContent() {
  const tt = useT();
  return (
    <Wrapper>
      <Article>
        <Eyebrow>{brand.name}</Eyebrow>
        <Title>{tt("CancellationPolicyContent.cancellation-policy")}</Title>
        <Updated>{tt("CancellationPolicyContent.last-updated")}</Updated>

        <Lead>
          {tt("CancellationPolicyContent.this-policy-explains-how-cancellations")}</Lead>

        <SectionHeading>{tt("CancellationPolicyContent.s1-title")}</SectionHeading>
        <Paragraph>
          {tt("CancellationPolicyContent.s1-intro")}</Paragraph>
        <List>
          <li>
            <strong>{tt("CancellationPolicyContent.s1-t1")}</strong>{tt("CancellationPolicyContent.s1-d1")}</li>
          <li>
            <strong>{tt("CancellationPolicyContent.s1-t2")}</strong>{tt("CancellationPolicyContent.s1-d2")}</li>
          <li>
            <strong>{tt("CancellationPolicyContent.s1-t3")}</strong>{tt("CancellationPolicyContent.s1-d3")}</li>
          <li>
            {tt("CancellationPolicyContent.s1-multiday")}</li>
          <li>
            {tt("CancellationPolicyContent.s1-bereavement")}</li>
          <li>
            {tt("CancellationPolicyContent.s1-flight-weather")}</li>
          <li>
            {tt("CancellationPolicyContent.flight-tracked-airport-transfers-automatically")}</li>
        </List>

        <SectionHeading>{tt("CancellationPolicyContent.s2-title")}</SectionHeading>
        <Paragraph>
          {tt("CancellationPolicyContent.accommodation-cancellations-follow-the-individual")}</Paragraph>
        <List>
          <li>
            <strong>{tt("CancellationPolicyContent.more-than-60-days-before")}</strong>{tt("CancellationPolicyContent.deposit-refundable-less-a-small")}</li>
          <li>
            <strong>{tt("CancellationPolicyContent.30-to-60-days-before")}</strong>{tt("CancellationPolicyContent.deposit-is-non-refundable-balance")}</li>
          <li>
            <strong>{tt("CancellationPolicyContent.less-than-30-days-before")}</strong>{tt("CancellationPolicyContent.full-booking-value-is-due")}</li>
          <li>
            <strong>{tt("CancellationPolicyContent.peak-season")}</strong> {tt("CancellationPolicyContent.mid-december-to-mid-january")}</li>
        </List>
        <Paragraph>
          {tt("CancellationPolicyContent.where-a-villa-or-hotel")}</Paragraph>

        <SectionHeading>{tt("CancellationPolicyContent.s3-title")}</SectionHeading>
        <Paragraph>
          {tt("CancellationPolicyContent.where-a-booking-includes-a")}</Paragraph>

        <SectionHeading>{tt("CancellationPolicyContent.s4-title")}</SectionHeading>
        <Paragraph>
          {tt("CancellationPolicyContent.we-ll-always-try-to")}</Paragraph>
        <List>
          <li>
            {tt("CancellationPolicyContent.s4-chauffeur")}</li>
          <li>
            {tt("CancellationPolicyContent.accommodation-date-changes-are-subject")}</li>
        </List>

        <SectionHeading>{tt("CancellationPolicyContent.s5-title")}</SectionHeading>
        <Paragraph>
          {tt("CancellationPolicyContent.refunds-are-processed-to-the")}</Paragraph>
        <Paragraph>
          {tt("CancellationPolicyContent.s5-deductions")}</Paragraph>

        <SectionHeading>{tt("CancellationPolicyContent.s6-title")}</SectionHeading>
        <Paragraph>
          {tt("CancellationPolicyContent.on-very-rare-occasions-we")}</Paragraph>
        <List>
          <li>
            {tt("CancellationPolicyContent.we-ll-offer-a-replacement")}</li>
          <li>
            {tt("CancellationPolicyContent.if-no-acceptable-alternative-can")}</li>
        </List>

        <SectionHeading>{tt("CancellationPolicyContent.s7-title")}</SectionHeading>
        <Paragraph>
          {tt("CancellationPolicyContent.the-fastest-way-to-change")}</Paragraph>
        <ContactBlock>
          <strong>{tt("CancellationPolicyContent.cape-town-concierge")}</strong>
          <br />
          {tt("CancellationPolicyContent.whatsapp")}{" "}<a href={tt.path(`https://wa.me/${brand.whatsappNumber}`)}>{brand.phone}</a>
          <br />
          {tt("CancellationPolicyContent.email")}{" "}<a href={tt.path(`mailto:${brand.contactEmail}`)}>{brand.contactEmail}</a>
          <br />
          {tt("CancellationPolicyContent.please-include-your-booking-reference")}</ContactBlock>

        <SectionHeading>{tt("CancellationPolicyContent.s8-title")}</SectionHeading>
        <Paragraph>
          {tt("CancellationPolicyContent.we-may-update-this-policy")}</Paragraph>
      </Article>
    </Wrapper>
  );
}
