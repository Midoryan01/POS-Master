"use client";

import React, { useEffect, useState } from "react";
import Image, { type ImageProps } from "next/image";

interface ProductImageProps
  extends Omit<ImageProps, "src" | "onError"> {
  src?: string | null;
  fallbackSrc?: string;
}

const DEFAULT_FALLBACK = "/no-image.svg";

export default function ProductImage({
  src,
  alt,
  fallbackSrc = DEFAULT_FALLBACK,
  ...props
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const trimmedSrc = typeof src === "string" ? src.trim() : "";
  const resolvedSrc = !trimmedSrc || hasError ? fallbackSrc : trimmedSrc;
  const isDataOrSvg =
    resolvedSrc.startsWith("data:") || resolvedSrc.endsWith(".svg");

  return (
    <Image
      {...props}
      src={resolvedSrc}
      alt={alt}
      unoptimized={isDataOrSvg}
      onError={() => {
        if (!hasError) {
          setHasError(true);
        }
      }}
    />
  );
}
