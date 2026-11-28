import { useEffect, useState } from 'react';
import { buildSvgFallback } from '../utils/imageFallback';

/**
 * Image component that resets on src changes and falls back to a branded SVG graphic.
 */
export default function SafeImage({ src, alt, className = '', fallbackTitle }) {
  const [imgSrc, setImgSrc] = useState(src || buildSvgFallback(fallbackTitle || alt));

  useEffect(() => {
    setImgSrc(src || buildSvgFallback(fallbackTitle || alt));
  }, [src, fallbackTitle, alt]);

  const handleError = () => {
    const fallback = buildSvgFallback(fallbackTitle || alt);
    if (imgSrc !== fallback) {
      setImgSrc(fallback);
    }
  };

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={handleError}
      className={className}
    />
  );
}
