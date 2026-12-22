import { css } from "styled-components";

/**
 * Shared premium black banner look (no photo). Used by every public page hero
 * and by ChauffeurHero so they stay identical. Gold comes from the brand theme.
 */
export const blackHeroSurface = css`
  position: relative;
  overflow: hidden;
  isolation: isolate;
  color: white;
  background:
    radial-gradient(
      ellipse at 85% 0%,
      color-mix(in srgb, ${({ theme }) => theme.colors.gold} 14%, transparent),
      transparent 55%
    ),
    radial-gradient(ellipse at 0% 100%, rgba(255, 255, 255, 0.04), transparent 50%),
    linear-gradient(180deg, #0b0b0c 0%, #050505 100%);
  border-bottom: 1px solid
    color-mix(in srgb, ${({ theme }) => theme.colors.gold} 25%, transparent);
`;

/** Standard banner padding, the same height as the vehicle page. */
export const blackHeroPadding = css`
  padding: 120px 0 90px;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: 150px 0 110px;
  }
`;

/** Gold pill used for the eyebrow above the banner title. */
export const blackHeroEyebrow = css`
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  padding: 0 12px;
  border-radius: 999px;
  background: color-mix(in srgb, ${({ theme }) => theme.colors.gold} 10%, transparent);
  border: 1px solid color-mix(in srgb, ${({ theme }) => theme.colors.gold} 35%, transparent);
  color: color-mix(in srgb, ${({ theme }) => theme.colors.gold} 85%, white);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 16px;
`;
