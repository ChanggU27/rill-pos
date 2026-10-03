import { MinusIcon, PlusIcon } from "@heroicons/react/24/outline";

interface RefillStepperProps {
  label: string;
  subtitle: string;
  value: number;
  onChange: (newValue: number) => void;
  price?: number;
  stock?: number;
  lowStockThreshold?: number;
}

export function RefillStepper({
  label,
  subtitle,
  value,
  onChange,
  price,
  stock,
  lowStockThreshold = 10
}: RefillStepperProps) {
  return (
    <div className="flex flex-col justify-between rounded-lg border border-neutral-200 bg-neutral-50/50 p-2 transition-colors">
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-neutral-900">
              {label}
            </span>
            {stock !== undefined && (
              <span
                className={`inline-flex items-center justify-center rounded-full text-[9px] px-1 h-3.5 min-w-[14px] font-bold ${
                  stock === 0
                    ? "bg-rose-600 text-white"
                    : stock <= lowStockThreshold
                      ? "bg-amber-500 text-white"
                      : "bg-neutral-900 text-white"
                }`}
                title={`In stock: ${stock}`}
              >
                {stock}
              </span>
            )}
          </div>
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
          disabled={stock !== undefined && value >= stock}
          className="flex h-6 w-6 items-center justify-center rounded-md border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 transition-colors cursor-pointer"
          aria-label={`Increase ${label}`}
        >
          <PlusIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
