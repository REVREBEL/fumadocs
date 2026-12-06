import {
  ImageZoom as BaseImageZoom,
  Lightbox as BaseLightbox,
} from "fumadocs-ui/components/image-zoom";
import type { ComponentProps, ReactNode } from "react";

export { BaseImageZoom as ImageZoom, BaseLightbox as Lightbox };

export type FigureProps = ComponentProps<"figure"> & {
  caption?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Figure({
  caption,
  children,
  className = "",
  ...props
}: FigureProps) {
  return (
    <figure
      className={["fd-p-figure", className].filter(Boolean).join(" ")}
      {...props}
    >
      <div className="fd-p-figure__content">{children}</div>
      {caption ? (
        <figcaption className="fd-p-figure__caption">{caption}</figcaption>
      ) : null}
    </figure>
  );
}

export type MediaEmbedProps = ComponentProps<"div"> & {
  src: string;
  title: string;
  aspectRatio?: "16/9" | "4/3" | "1/1" | "21/9";
  allowFullScreen?: boolean;
  className?: string;
};

export function MediaEmbed({
  src,
  title,
  aspectRatio = "16/9",
  allowFullScreen = true,
  className = "",
  ...props
}: MediaEmbedProps) {
  return (
    <div
      className={["fd-p-media-embed", className].filter(Boolean).join(" ")}
      style={{ aspectRatio }}
      {...props}
    >
      <iframe
        src={src}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen={allowFullScreen}
        className="fd-p-media-embed__iframe"
      />
    </div>
  );
}
