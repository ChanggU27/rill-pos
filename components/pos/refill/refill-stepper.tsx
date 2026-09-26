import { MinusIcon, PlusIcon } from "@heroicons/react/24/outline";

interface RefillStepperProps {
  label: string;
  subtitle: string;
  value: number;
  onChange: (newValue: number) => void;
  price?: number;
}

export function RefillStepper({
  label,
  subtitle,
  value,
  onChange,
  price,
}: RefillStepperProps) {
  return (
    <div className="flex flex-col justify-between rounded-lg border border-neutral-200 bg-neutral-50/50 p-2 transition-colors">
      <div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-neutral-900">
            {label}
          </span>
          {price !== undefined && (
            <span className="text-[10px] text-neutral-500 font-mono">
              ₱{price}
            </span>
          )}
        </div>
        <div className="text-[10px] text-neutral-500">{subtitle}</div>
      </div>

      <div className="mt-2 flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, value - 1))}
          disabled={value === 0}
          className="flex h-6 w-6 items-center justify-center rounded-md border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 transition-colors cursor-pointer"
          aria-label={`Decrease ${label}`}
        >
          <MinusIcon className="h-3.5 w-3.5" />
        </button>

        <span className="text-sm font-bold text-neutral-900 tabular-nums min-w-[16px] text-center">
          {value}
        </span>

        <button
          type="button"
          onClick={() => onChange(value + 1)}
          className="flex h-6 w-6 items-center justify-center rounded-md border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
          aria-label={`Increase ${label}`}
        >
          <PlusIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
