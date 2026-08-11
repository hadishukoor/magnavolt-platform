import React from 'react';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

/**
 * ScrollReveal: Renders children immediately so that all section content
 * is rendered and visible when the page loads, printable, and accessible
 * without requiring scroll events.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
}) => {
  return <div className={className}>{children}</div>;
};
