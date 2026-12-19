import type { ReactNode } from 'react';
import { formatRupiah } from '@/lib/format';

interface OrderSummaryProps {
    subtotalRp: number;
    deliveryFeeRp?: number | null;
    discountRp?: number;
    totalRp?: number;
    itemCount: number;
    action?: ReactNode;
}

export function OrderSummary({
    subtotalRp,
    deliveryFeeRp = null,
    discountRp = 0,
    totalRp,
    itemCount,
    action,
}: OrderSummaryProps) {
    const computedTotal = totalRp ?? subtotalRp + (deliveryFeeRp ?? 0) - discountRp;

    return (
        <aside className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6">
            <h2 className="font-display text-[24px] font-semibold text-[#34251F]">Ringkasan Pesanan</h2>

            <dl className="mt-4 space-y-3 border-t border-[#E8DDD1] pt-4 text-[15px]">
                <div className="flex items-center justify-between">
                    <dt className="text-[#68463A]">Subtotal ({itemCount} kue)</dt>
                    <dd className="font-medium tabular-nums text-[#34251F]">{formatRupiah(subtotalRp)}</dd>
                </div>

                {deliveryFeeRp !== null && (
                    <div className="flex items-center justify-between">
                        <dt className="text-[#68463A]">Ongkos kirim</dt>
                        <dd className="font-medium tabular-nums text-[#34251F]">
                            {deliveryFeeRp === 0 ? 'Gratis (Pickup)' : formatRupiah(deliveryFeeRp)}
                        </dd>
                    </div>
                )}

                {discountRp > 0 && (
                    <div className="flex items-center justify-between">
                        <dt className="text-[#68463A]">Diskon</dt>
                        <dd className="font-medium tabular-nums text-[#35664B]">−{formatRupiah(discountRp)}</dd>
                    </div>
                )}

                <div className="flex items-center justify-between border-t border-[#E8DDD1] pt-3 text-[17px] font-semibold text-[#34251F]">
                    <dt>{deliveryFeeRp === null ? 'Estimasi total' : 'Total final'}</dt>
                    <dd className="tabular-nums">{formatRupiah(computedTotal)}</dd>
                </div>
            </dl>

            {action && <div className="mt-6">{action}</div>}
        </aside>
    );
}
