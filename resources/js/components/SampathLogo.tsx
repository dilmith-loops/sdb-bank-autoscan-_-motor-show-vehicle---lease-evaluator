import React from 'react';
import { withBasePath } from '../utils/basePath';

const logoColor = withBasePath('/sampath-logo.png');
const logoWhite = withBasePath('/sampath-logo-white.png');

interface SampathLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** `white` = for dark surfaces (white wordmark), `color`/`dark` = for light surfaces. */
  variant?: 'color' | 'white' | 'dark';
  /** Kept for API compatibility; the official lockup already carries the tagline. */
  showSubtitle?: boolean;
  subtitleClassName?: string;
}

/** Official Sampath Bank lockup (emblem + wordmark + "We Present Your Future"). */
export const SampathLogo: React.FC<SampathLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'color',
}) => {
  const heights = {
    sm: 'h-7 sm:h-8',
    md: 'h-9 sm:h-10',
    lg: 'h-11 sm:h-12',
    xl: 'h-16',
  };

  return (
    <div className={`inline-flex items-center ${heights[size]} ${className}`}>
      <img
        src={variant === 'white' ? logoWhite : logoColor}
        alt="Sampath Bank — We Present Your Future"
        className="h-full w-auto object-contain select-none"
        draggable={false}
      />
    </div>
  );
};
