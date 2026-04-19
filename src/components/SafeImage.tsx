import React, { useState, useEffect, useRef } from 'react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallback?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({ 
  src, 
  alt, 
  className, 
  fallback = 'https://picsum.photos/seed/bakery/800/800',
  ...props 
}) => {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const imgRef = useRef<HTMLImageElement>(null);

  // Reset states when src changes
  useEffect(() => {
    setError(false);
    setLoading(true);
    
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 3000);

    return () => clearTimeout(timeout);
  }, [src]);

  const handleError = () => {
    if (!error) {
      setError(true);
    } else {
      setLoading(false);
    }
  };

  const handleLoad = () => {
    setLoading(false);
  };

  return (
    <div className={`relative overflow-hidden bg-gray-100 ${className}`}>
      {loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-200/30">
          <div className="w-6 h-6 border-2 border-gray-300 border-t-olive rounded-full animate-spin" />
        </div>
      )}
      <img
        ref={imgRef}
        src={error ? fallback : (src || fallback)}
        alt={alt}
        className={`w-full h-full object-cover transition-all duration-300 ${loading ? 'scale-105 blur-sm opacity-50' : 'scale-100 blur-0 opacity-100'}`}
        onError={handleError}
        onLoad={handleLoad}
        referrerPolicy="no-referrer"
        {...props}
      />
    </div>
  );
};
