interface FilterOption {
  label: string;
  value: string;
}

interface JobFiltersProps {
  options?: FilterOption[];
  activeFilter: string;
  onFilterChange: (value: string) => void;
  className?: string;
}

const DEFAULT_OPTIONS: FilterOption[] = [
  { label: 'ALL JOBS', value: 'ALL' },
  { label: 'ACTIVE JOBS', value: 'ACTIVE' },
  { label: 'ASSIGNED / WAITING', value: 'Assigned' },
  { label: 'IN PROGRESS', value: 'InProgress' },
  { label: 'COMPLETED', value: 'Completed' },
];

export function JobFilters({
  options = DEFAULT_OPTIONS,
  activeFilter,
  onFilterChange,
  className = '',
}: JobFiltersProps) {
  return (
    <div className={`relative flex items-center ${className}`}>
      {/* Scrolling container */}
      <div className="flex overflow-x-auto scrollbar-hide space-x-2 py-1 w-full">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onFilterChange(opt.value)}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex-shrink-0 ${
              activeFilter === opt.value
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-slate-50 to-transparent md:hidden" />
    </div>
  );
}
