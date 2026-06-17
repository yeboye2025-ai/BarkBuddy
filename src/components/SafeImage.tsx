import * as React from "react";

interface SafeImageProps {
  src?: string;
  alt?: string;
  className?: string;
  fallbackEmoji?: string;
  containerClassName?: string;
}

export default function SafeImage({
  src,
  alt,
  className,
  fallbackEmoji = "🐾",
  containerClassName = "",
}: SafeImageProps) {
  const [hasError, setHasError] = React.useState(false);

  if (hasError || !src) {
    return (
      <div 
        className={`w-full h-full min-h-[3.5rem] bg-gradient-to-br from-[#F8F7F4] via-[#F0EFF9] to-[#E8E7FA] border border-[#8B7CFF]/10 flex flex-col items-center justify-center relative select-none animate-fadeIn ${containerClassName}`}
      >
        {/* Decorative inner pattern */}
        <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#8B7CFF_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        {/* Cute dog paw or custom emoji with modern floating effect */}
        <div className="text-2xl filter drop-shadow-sm transform hover:scale-110 transition duration-300">
          {fallbackEmoji}
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      // Set alt to empty string on the actual element to prevent browser 
      // from rendering huge text inside the image frame if it fails temporarily
      alt=""
      className={className}
      onError={() => setHasError(true)}
      referrerPolicy="no-referrer"
    />
  );
}
