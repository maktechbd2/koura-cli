import React from 'react';

// Inverse SVG is white and orange on a transparent background, so it sits on the dark header and footer.
export const BRAND_LOGO_SRC = '/assets/logo/taskyshop_inverse.svg';
export const BRAND_LOGO_WIDTH = 1000;
export const BRAND_LOGO_HEIGHT = 848;

const BrandLogo = ({ className = '' }) => (
  <img
    src={BRAND_LOGO_SRC}
    alt="TaskyShop"
    width={BRAND_LOGO_WIDTH}
    height={BRAND_LOGO_HEIGHT}
    className={`block ${className}`}
  />
);

export default BrandLogo;
