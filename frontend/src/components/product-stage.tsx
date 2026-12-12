import type { ReactNode } from 'react';

export function ProductStage({
  className,
  category,
  children,
}: {
  className: string;
  category: string;
  children: ReactNode;
}) {
  return <div className={`product-stage ${className}`} data-category={category}>{children}</div>;
}
