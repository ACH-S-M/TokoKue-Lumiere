import { Link, router } from '@inertiajs/react';
import { useState } from 'react';
import type { CartItemData } from '@/types';
import { formatRupiah } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { QuantityStepper } from './QuantityStepper';

interface CartItemRowProps {
    item: CartItemData;
}

export function CartItemRow({ item }: CartItemRowProps) {
    const [busy, setBusy] = useState(false);

    const updateQty = (nextQty: number) => {
        setBusy(true);
        router.patch(
            `/keranjang/items/${item.id}`,
            { quantity: nextQty },
            {
                preserveScroll: true,
                onFinish: () => setBusy(false),
            },
        );
    };

    const removeItem = () => {
        setBusy(true);
        router.delete(`/keranjang/items/${item.id}`, {
            preserveScroll: true,
            onFinish: () => setBusy(false),
        });
    };

    const maxQty =
        item.fulfillment_mode === 'made_to_order'
            ? 10
            : Math.max(item.quantity, item.available_qty ?? item.quantity);

    return (
        <div className="flex flex-col gap-4 border-b border-[#E8DDD1] py-5 sm:flex-row sm:items-start">
            <div className="h-28 w-24 shrink-0 overflow-hidden rounded-[8px] border border-[#E8DDD1] bg-[#FAF6EF]">
                <img
                    src={item.image_url}
                    alt={item.product_name}
                    width={192}
                    height={240}
                    className="h-full w-full object-cover"
                />
            </div>

            <div className="flex flex-1 flex-col justify-between gap-3">
                <div className="flex flex-col justify-between gap-2 sm:flex-row">
                    <div>
                        <h3 className="font-display text-[22px] font-medium leading-[1.2] text-[#34251F]">
                            {item.product_slug ? (
                                <Link href={`/produk/${item.product_slug}`} className="hover:underline underline-offset-4">
                                    {item.product_name}
                                </Link>
                            ) : (
                                item.product_name
                            )}
                        </h3>
                        <p className="mt-1 text-[14px] text-[#68463A]">
                            Ukuran {item.size_code} ({item.size_label})
                            {item.diameter_cm ? ` · ${item.diameter_cm} cm` : ''}
                            {item.serving_label ? ` · ${item.serving_label}` : ''}
                        </p>
                        {item.personalization && (
                            <p className="mt-1 text-[13px] text-[#68463A]">
                                Ucapan: &ldquo;{item.personalization}&rdquo;
                            </p>
                        )}
                        <div className="mt-2 flex flex-wrap gap-2">
                            {item.price_changed && (
                                <Badge tone="warning">
                                    Harga berubah dari {formatRupiah(item.unit_price_snapshot_rp)} menjadi{' '}
                                    {formatRupiah(item.live_unit_price_rp)}
                                </Badge>
                            )}
                            {!item.is_available && item.unavailable_reason && (
                                <Badge tone="danger">{item.unavailable_reason}</Badge>
                            )}
                        </div>
                    </div>

                    <div className="text-left sm:text-right">
                        <p className="text-[16px] font-semibold tabular-nums text-[#34251F]">
                            {formatRupiah(item.line_total_rp)}
                        </p>
                        <p className="text-[13px] tabular-nums text-[#68463A]">
                            {formatRupiah(item.live_unit_price_rp)} / kue
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <QuantityStepper
                        value={item.quantity}
                        max={maxQty}
                        disabled={busy || !item.is_available}
                        onChange={updateQty}
                    />

                    <button
                        type="button"
                        onClick={removeItem}
                        disabled={busy}
                        className="min-h-[38px] rounded-[6px] px-2.5 text-[14px] font-medium text-[#A52E37] hover:bg-[#A52E37]/8 disabled:opacity-45 cursor-pointer"
                    >
                        Hapus
                    </button>
                </div>
            </div>
        </div>
    );
}
