import type { KeyboardEvent } from 'react';
import type { ProductVariantData } from '@/types';
import { formatRupiah } from '@/lib/format';

interface VariantSelectorProps {
    variants: ProductVariantData[];
    selectedVariantId: number | null;
    fulfillmentMode: 'ready_stock' | 'made_to_order';
    onSelect: (variant: ProductVariantData) => void;
    error?: string;
}

export function VariantSelector({
    variants,
    selectedVariantId,
    fulfillmentMode,
    onSelect,
    error,
}: VariantSelectorProps) {
    const availableVariants = variants.filter((v) => v.is_available);

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
        if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) {
            return;
        }
        event.preventDefault();
        if (availableVariants.length === 0) {
            return;
        }

        const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
        const currentAvailableIndex = availableVariants.findIndex((v) => v.id === variants[currentIndex]?.id);
        const startIdx = currentAvailableIndex === -1 ? 0 : currentAvailableIndex;
        const nextIdx = (startIdx + direction + availableVariants.length) % availableVariants.length;
        const nextVariant = availableVariants[nextIdx];
        if (nextVariant) {
            onSelect(nextVariant);
        }
    };

    return (
        <div className="space-y-2.5">
            <div className="flex items-baseline justify-between">
                <span id="variant-group-label" className="text-[14px] font-medium text-[#34251F]">
                    Pilih ukuran
                </span>
                <span className="text-[13px] text-[#68463A]">Harga menyesuaikan ukuran</span>
            </div>

            <div
                role="radiogroup"
                aria-labelledby="variant-group-label"
                className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 sm:grid-cols-3"
            >
                {variants.map((variant, index) => {
                    const isSelected = selectedVariantId === variant.id;
                    const disabled = !variant.is_available;

                    return (
                        <button
                            key={variant.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            disabled={disabled}
                            onClick={() => onSelect(variant)}
                            onKeyDown={(e) => handleKeyDown(e, index)}
                            className={`flex flex-col items-start justify-between rounded-[8px] border p-3.5 text-left transition-colors duration-150 ${
                                disabled
                                    ? 'border-[#E8DDD1] bg-[#FAF6EF] text-[#68463A]/60 cursor-not-allowed'
                                    : isSelected
                                      ? 'border-[#34251F] bg-[#34251F] text-[#FAF6EF] cursor-pointer'
                                      : 'border-[#E8DDD1] bg-[#FFFDFA] text-[#34251F] hover:border-[#68463A] cursor-pointer'
                            }`}
                        >
                            <div className="flex w-full items-center justify-between gap-2">
                                <span className="text-[16px] font-semibold">
                                    {variant.size_code}
                                </span>
                                {disabled ? (
                                    <span className="text-[12px] font-medium text-[#A52E37]">Habis</span>
                                ) : isSelected ? (
                                    <span className="text-[12px] font-medium" aria-hidden="true">Dipilih</span>
                                ) : null}
                            </div>

                            <div className={`mt-1.5 space-y-0.5 text-[13px] ${isSelected ? 'text-[#FAF6EF]/85' : 'text-[#68463A]'}`}>
                                <p>
                                    {[
                                        variant.diameter_cm ? `${variant.diameter_cm} cm` : null,
                                        variant.serving_label,
                                    ]
                                        .filter(Boolean)
                                        .join(' · ') || variant.size_label}
                                </p>
                                <p className={`font-semibold tabular-nums ${isSelected ? 'text-[#FAF6EF]' : disabled ? 'text-[#68463A]/70' : 'text-[#34251F]'}`}>
                                    {formatRupiah(variant.price_rp)}
                                </p>
                                {!disabled && fulfillmentMode === 'ready_stock' && variant.available_qty !== null && (
                                    <p className="text-[12px]">Tersedia {variant.available_qty} kue</p>
                                )}
                                {!disabled && fulfillmentMode === 'made_to_order' && (
                                    <p className="text-[12px]">Made to order</p>
                                )}
                            </div>
                        </button>
                    );
                })}
            </div>

            {error && (
                <p role="alert" className="text-[13px] font-medium text-[#A52E37]">
                    {error}
                </p>
            )}
        </div>
    );
}
