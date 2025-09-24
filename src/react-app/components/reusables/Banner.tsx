
import React from 'react';

interface BannerProps {
  src: string;
  alt: string;
}

const Banner: React.FC<BannerProps> = ({ src, alt }) => {
  return (
    <img src={src} alt={alt} className="w-full h-48 object-cover" />
  );
};

export default Banner;
