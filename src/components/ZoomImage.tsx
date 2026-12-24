import { useState } from "react";
import { createPortal } from "react-dom";

type Preview = { src: string; caption: string; left: number; top: number; size: number; above: boolean };

interface ZoomImageProps {
  src: string;
  alt: string;
  /** Caption shown under the enlarged preview. Defaults to the alt text. */
  caption?: string;
  width: number;
  height: number;
  className?: string;
  /** How many times the thumbnail width the preview is. */
  factor?: number;
  /** Show the enlarged preview on hover. Set false to keep the image static. */
  zoom?: boolean;
}

/**
 * Thumbnail that shows a bigger, non-interactive copy of itself on hover.
 * The preview is portalled to <body> so no overflow container can clip it.
 * Right-click and drag are disabled: the image is not meant to be saved.
 */
export default function ZoomImage({ src, alt, caption, width, height, className, factor = 1.5, zoom = true }: ZoomImageProps) {
  const [preview, setPreview] = useState<Preview | null>(null);

  return (
    <>
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        draggable={false}
        onContextMenu={(event) => event.preventDefault()}
        onMouseEnter={
          zoom
            ? (event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                const size = rect.width * factor;
                const above = rect.top > size + 64;
                setPreview({
                  src,
                  caption: caption ?? alt,
                  left: rect.left + rect.width / 2,
                  top: above ? rect.top - 10 : rect.bottom + 10,
                  size,
                  above,
                });
              }
            : undefined
        }
        onMouseLeave={zoom ? () => setPreview(null) : undefined}
        className={className}
      />

      {createPortal(
        zoom && preview ? (
          <figure
            aria-hidden="true"
            className={`pointer-events-none fixed z-[9999] -translate-x-1/2 ${preview.above ? "-translate-y-full" : ""}`}
            style={{ left: preview.left, top: preview.top, width: preview.size }}
          >
            <img
              src={preview.src}
              alt=""
              draggable={false}
              className="w-full rounded-xl border border-line object-cover shadow-2xl [-webkit-user-drag:none]"
            />
            {preview.caption ? (
              <figcaption className="mt-2 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">
                {preview.caption}
              </figcaption>
            ) : null}
          </figure>
        ) : null,
        document.body,
      )}
    </>
  );
}
