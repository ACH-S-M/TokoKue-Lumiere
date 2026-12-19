import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import type { OrderItemSnapshot } from '@/types';
import { formatDateTime, formatRupiah, orderStatusTone, paymentStatusTone } from '@/lib/format';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface AdminOrderShowProps {
    order: {
        order_number: string;
        contact_name: string;
        contact_phone: string;
        contact_email: string;
        delivery_method: string;
        delivery_method_label: string;
        address_snapshot: string | null;
        requested_slot: string | null;
        notes: string | null;
        subtotal_rp: number;
        delivery_fee_rp: number;
        total_rp: number;
        order_status: string;
        order_status_label: string;
        payment_status: string;
        payment_status_label: string;
        created_at: string;
        items: OrderItemSnapshot[];
        latest_payment: {
            provider: string;
            external_ref: string;
            amount_rp: number;
            payment_status: string;
            paid_at: string | null;
        } | null;
        payment_events: Array<{
            id: number;
            provider: string;
            external_event_key: string;
            received_at: string | null;
            processed_at: string | null;
        }>;
        allowed_next_statuses: Array<{
            value: string;
            label: string;
        }>;
    };
}

export default function Show({ order }: AdminOrderShowProps) {
    const [updating, setUpdating] = useState(false);

    const transitionTo = (target: string) => {
        setUpdating(true);
        router.patch(
            `/admin/pesanan/${order.order_number}/status`,
            { order_status: target },
            {
                preserveScroll: true,
                onFinish: () => setUpdating(false),
            },
        );
    };

    return (
        <AdminLayout title={`Pesanan ${order.order_number}`}>
            <Head title={`Admin Pesanan ${order.order_number}`} />

            <div className="space-y-6">
                <div>
                    <Link href="/admin/pesanan" className="text-[14px] font-medium text-[#68463A] hover:text-[#34251F]">
                        ← Kembali ke daftar pesanan
                    </Link>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-8 space-y-6">
                        <section className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8DDD1] pb-4">
                                <div>
                                    <h2 className="font-display text-[24px] font-semibold text-[#34251F]">
                                        Item Pesanan (Snapshot)
                                    </h2>
                                    <p className="text-[13px] text-[#68463A]">
                                        Dibuat {formatDateTime(order.created_at)}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Badge tone={paymentStatusTone(order.payment_status)}>
                                        Bayar: {order.payment_status_label}
                                    </Badge>
                                    <Badge tone={orderStatusTone(order.order_status)}>
                                        Status: {order.order_status_label}
                                    </Badge>
                                </div>
                            </div>

                            <div className="mt-4 divide-y divide-[#E8DDD1]">
                                {order.items.map((item) => (
                                    <div key={item.id} className="flex items-start justify-between gap-4 py-3 text-[14px]">
                                        <div>
                                            <p className="font-medium text-[#34251F]">{item.product_name_snapshot}</p>
                                            <p className="text-[#68463A]">
                                                {item.size_code_snapshot} ({item.size_label_snapshot}) · SKU {item.sku_snapshot} ·{' '}
                                                {item.quantity} × {formatRupiah(item.unit_price_rp)}
                                            </p>
                                            {item.personalization && (
                                                <p className="text-[13px] text-[#68463A]">
                                                    Ucapan: &ldquo;{item.personalization}&rdquo;
                                                </p>
                                            )}
                                        </div>
                                        <p className="font-semibold tabular-nums">{formatRupiah(item.line_total_rp)}</p>
                                    </div>
                                ))}
                            </div>

                            <dl className="mt-4 space-y-1.5 border-t border-[#E8DDD1] pt-4 text-[14px]">
                                <div className="flex justify-between">
                                    <dt className="text-[#68463A]">Subtotal</dt>
                                    <dd className="tabular-nums">{formatRupiah(order.subtotal_rp)}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-[#68463A]">Ongkos kirim</dt>
                                    <dd className="tabular-nums">{formatRupiah(order.delivery_fee_rp)}</dd>
                                </div>
                                <div className="flex justify-between border-t border-[#E8DDD1] pt-2 text-[16px] font-semibold">
                                    <dt>Total</dt>
                                    <dd className="tabular-nums">{formatRupiah(order.total_rp)}</dd>
                                </div>
                            </dl>
                        </section>

                        <section className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6">
                            <h2 className="font-display text-[22px] font-semibold text-[#34251F]">
                                Log Event Webhook Pembayaran
                            </h2>
                            {order.payment_events.length === 0 ? (
                                <p className="mt-3 text-[14px] text-[#68463A]">Belum ada webhook event diterima.</p>
                            ) : (
                                <ul className="mt-3 divide-y divide-[#E8DDD1] text-[13px]">
                                    {order.payment_events.map((ev) => (
                                        <li key={ev.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                                            <span className="font-mono text-[#34251F]">
                                                {ev.provider} · {ev.external_event_key}
                                            </span>
                                            <span className="text-[#68463A]">
                                                Diproses: {formatDateTime(ev.processed_at)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </div>

                    <div className="lg:col-span-4 space-y-6">
                        <section className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6 space-y-4">
                            <h2 className="font-display text-[22px] font-semibold text-[#34251F]">
                                Transisi Status Fulfillment
                            </h2>
                            {order.allowed_next_statuses.length === 0 ? (
                                <p className="text-[14px] text-[#68463A]">
                                    Pesanan berada pada status akhir ({order.order_status_label}).
                                </p>
                            ) : (
                                <div className="space-y-2.5">
                                    {order.allowed_next_statuses.map((next) => (
                                        <Button
                                            key={next.value}
                                            variant={next.value === 'cancelled' ? 'danger' : 'primary'}
                                            size="sm"
                                            disabled={updating}
                                            onClick={() => transitionTo(next.value)}
                                            className="w-full"
                                        >
                                            Ubah ke: {next.label}
                                        </Button>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6 space-y-3 text-[14px]">
                            <h2 className="font-display text-[22px] font-semibold text-[#34251F]">
                                Kontak &amp; Pengiriman
                            </h2>
                            <p className="font-medium text-[#34251F]">{order.contact_name}</p>
                            <p className="text-[#68463A]">{order.contact_phone}</p>
                            <p className="text-[#68463A]">{order.contact_email}</p>
                            <div className="border-t border-[#E8DDD1] pt-3">
                                <p className="font-medium text-[#34251F]">{order.delivery_method_label}</p>
                                {order.address_snapshot && <p className="mt-1 text-[#68463A]">{order.address_snapshot}</p>}
                                {order.requested_slot && <p className="mt-1 text-[#68463A]">Slot: {order.requested_slot}</p>}
                                {order.notes && <p className="mt-1 text-[#68463A]">Catatan: {order.notes}</p>}
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
