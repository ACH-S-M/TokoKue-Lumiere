interface QuantityStepperProps {
    value: number;
    min?: number;
    max: number;
    disabled?: boolean;
    onChange: (next: number) => void;
}

export function QuantityStepper({
    value,
    min = 1,
    max,
    disabled = false,
    onChange,
}: QuantityStepperProps) {
    const canDecrement = !disabled && value > min;
    const canIncrement = !disabled && value < max;

    return (
        <div className="inline-flex items-center rounded-[8px] border border-[#E8DDD1] bg-[#FFFDFA]">
            <button
                type="button"
                onClick={() => canDecrement && onChange(value - 1)}
                disabled={!canDecrement}
                aria-label="Kurangi jumlah"
                className="inline-flex h-[44px] w-[44px] items-center justify-center text-[18px] text-[#34251F] hover:bg-[#FAF6EF] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
                −
            </button>
            <span
                className="min-w-[40px] px-2 text-center text-[15px] font-semibold tabular-nums text-[#34251F]"
                aria-live="polite"
            >
                {value}
            </span>
            <button
                type="button"
                onClick={() => canIncrement && onChange(value + 1)}
                disabled={!canIncrement}
                aria-label="Tambah jumlah"
                className="inline-flex h-[44px] w-[44px] items-center justify-center text-[18px] text-[#34251F] hover:bg-[#FAF6EF] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
                +
            </button>
        </div>
    );
}
