import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: React.ReactNode | string;
  path?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className = '' }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={`hidden md:flex items-center text-sm text-slate-500 font-medium mb-3 ${className}`}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const Icon = item.icon;

        return (
          <React.Fragment key={index}>
            {index > 0 && <ChevronRight className="h-3.5 w-3.5 mx-2 text-slate-400 flex-shrink-0" />}
            {item.path && !isLast ? (
              <Link
                to={item.path}
                className="hover:text-slate-900 transition-colors inline-flex items-center truncate max-w-[200px]"
              >
                {Icon && <Icon className="w-3.5 h-3.5 mr-1 text-slate-400 shrink-0" />}
                <span className="truncate">{item.label}</span>
              </Link>
            ) : (
              <span className={`inline-flex items-center truncate max-w-[240px] ${isLast ? 'text-slate-800 font-bold' : ''}`}>
                {Icon && <Icon className="w-3.5 h-3.5 mr-1 text-slate-500 shrink-0" />}
                <span className="truncate">{item.label}</span>
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
