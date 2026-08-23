import React, { useRef, useState, useLayoutEffect, useEffect, useCallback } from 'react';

export const A4_DOCUMENT_WIDTH = 794; // A4 width in pixels at standard 96 DPI (210mm)
export const A4_DOCUMENT_MIN_HEIGHT = 1123; // A4 min-height in pixels at standard 96 DPI (297mm)

export interface DocumentPreviewViewportProps {
  children: React.ReactNode;
  className?: string;
  documentWidth?: number;
}

/**
 * DocumentPreviewViewport
 * 
 * Reusable A4 Document Scaling & Zoom-to-Fit Viewport.
 * Automatically measures the available container width and scales the fixed A4 document
 * canvas proportionally down on mobile/tablet viewports, while preserving full 1:1 scale on desktop.
 * 
 * Accurately compensates layout height to eliminate phantom vertical whitespace and
 * prevents horizontal scrolling across all mobile device screen widths.
 */
export const DocumentPreviewViewport: React.FC<DocumentPreviewViewportProps> = ({
  children,
  className = '',
  documentWidth = A4_DOCUMENT_WIDTH,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const [scale, setScale] = useState<number>(1);
  const [scaledHeight, setScaledHeight] = useState<number | null>(null);

  const updateDimensions = useCallback(() => {
    if (!containerRef.current || !contentRef.current) return;

    // Available width inside preview container
    const containerWidth = containerRef.current.clientWidth;
    if (containerWidth <= 0) return;

    // Scale-to-fit calculation (never upscale above 1.0)
    const newScale = Math.min(1, Math.max(0.1, containerWidth / documentWidth));
    setScale(newScale);

    // Unscaled layout height of the A4 canvas
    const unscaledHeight = contentRef.current.offsetHeight || contentRef.current.scrollHeight || A4_DOCUMENT_MIN_HEIGHT;
    setScaledHeight(Math.ceil(unscaledHeight * newScale));
  }, [documentWidth]);

  useLayoutEffect(() => {
    updateDimensions();
  }, [updateDimensions]);

  useEffect(() => {
    updateDimensions();

    const containerEl = containerRef.current;
    const contentEl = contentRef.current;

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        updateDimensions();
      });

      if (containerEl) resizeObserver.observe(containerEl);
      if (contentEl) resizeObserver.observe(contentEl);
    }

    const handleWindowResize = () => {
      updateDimensions();
    };

    window.addEventListener('resize', handleWindowResize);
    window.addEventListener('orientationchange', handleWindowResize);

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener('resize', handleWindowResize);
      window.removeEventListener('orientationchange', handleWindowResize);
    };
  }, [updateDimensions]);

  return (
    <div
      ref={containerRef}
      className={`w-full flex flex-col items-center overflow-x-hidden print:overflow-visible print:w-auto ${className}`}
    >
      {/* Transformed Height & Width Sizing Container */}
      <div
        style={{
          width: scale < 1 ? `${Math.round(documentWidth * scale)}px` : `${documentWidth}px`,
          height: scaledHeight !== null && scale < 1 ? `${scaledHeight}px` : 'auto',
        }}
        className="relative shrink-0 mx-auto transition-[width,height] duration-75 print:w-full print:h-auto"
      >
        {/* Scaled A4 Document Canvas */}
        <div
          ref={contentRef}
          style={{
            width: `${documentWidth}px`,
            transform: scale < 1 ? `scale(${scale})` : undefined,
            transformOrigin: 'top left',
          }}
          className="origin-top-left print:transform-none print:w-full"
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export default DocumentPreviewViewport;
