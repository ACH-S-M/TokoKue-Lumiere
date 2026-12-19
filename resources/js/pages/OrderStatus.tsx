import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import type { OrderItemSnapshot } from '@/types';
import { formatDateTime, formatRupiah } from '@/lib/format';
import { StoreLayout } from '@/components/store/StoreLayout';
import { PaymentStatusBadge } from '@/components/store/PaymentStatusBadge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';

interface OrderStatusProps {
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
        discount_rp: number;
        total_rp: number;
        order_status: string;
        order_status_label: string;
        payment_status: string;
        payment_status_label: string;
        expires_at: string | null;
        created_at: string;
        items: OrderItemSnapshot[];
        latest_payment: {
            provider: string;
            external_ref: string;
            amount_rp: number;
            payment_status: string;
            paid_at: string | null;
        } | null;
        fulfillment_steps: Array<{
            key: string;
            label: string;
            reached: boolean;
            current: boolean;
        }>;
    };
    accessToken: string | null;
    isDemoSandbox: boolean;
}

export default function OrderStatus({ order, accessToken, isDemoSandbox }: OrderStatusProps) {
    const [simulating, setSimulating] = useState(false);

    const triggerSandbox = (outcome: 'paid' | 'failed' | 'expired') => {
        setSimulating(true);
        router.post(
            `/pesanan/${order.order_number}/sandbox-payment`,
            {
                outcome,
                token: accessToken,
            },
            {
                preserveScroll: true,
                onFinish: () => setSimulating(false),
            },
        );
    };

    return (
        <StoreLayout>
            <Head title={`Pesanan ${order.order_number}`} />

            <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-8 lg:px-16 lg:py-12">
                <div className="flex flex-col justify-between gap-4 border-b border-[#E8DDD1] pb-6 md:flex-row md:items-end">
                    <div>
                        <p className="text-[14px] text-[#68463A]">Detail Pesanan</p>
                        <h1 className="mt-1 font-display text-[36px] font-medium text-[#34251F] lg:text-[44px]">
                            {order.order_number}
                        </h1>
                        <p className="mt-1 text-[14px] text-[#68463A]">
                            Dibuat pada {formatDateTime(order.created_at)}
                        </p>
                    </div>

                    <PaymentStatusBadge
                        paymentStatus={order.payment_status}
                        paymentLabel={order.payment_status_label}
                        orderStatus={order.order_status}
                        orderLabel={order.order_status_label}
                    />
                </div>

                {order.order_status === 'needs_reconciliation' && (
                    <div className="mt-6">
                        <Alert tone="warning" title="Pesanan dalam pemeriksaan tim kami">
                            Pembayaran diterima setelah batas waktu reservasi stok berakhir. Tim atelier akan memverifikasi ketersediaan stok atau memproses pengembalian dana.
                        </Alert>
                    </div>
                )}

                <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-8 space-y-6">
                        <section className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6">
                            <h2 className="font-display text-[22px] font-semibold text-[#34251F]">
                                Progres Pesanan
                            </h2>
                            <ol className="mt-4 flex flex-wrap gap-3">
                                {order.fulfillment_steps.map((step) => (
                                    <li
                                        key={step.key}
                                        className={`rounded-[6px] border px-3.5 py-2 text-[13px] font-medium ${
                                            step.current
                                                ? 'border-[#34251F] bg-[#34251F] text-[#FAF6EF]'
                                                : step.reached
                                                  ? 'border-[#35664B]/35 bg-[#35664B]/8 text-[#35664B]'
                                                  : 'border-[#E8DDD1] bg-[#FAF6EF] text-[#68463A]'
                                        }`}
                                    >
                                        {step.label}
                                    </li>
                                ))}
                            </ol>
                        </section>

                        <section className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6">
                            <h2 className="font-display text-[22px] font-semibold text-[#34251F]">
                                Rincian Kue (Snapshot Pesanan)
                            </h2>
                            <div className="mt-4 divide-y divide-[#E8DDD1]">
                                {order.items.map((item) => (
                                    <div key={item.id} className="flex items-start justify-between gap-4 py-3.5 text-[15px]">
                                        <div>
                                            <p className="font-medium text-[#34251F]">{item.product_name_snapshot}</p>
                                            <p className="text-[13px] text-[#68463A]">
                                                Ukuran {item.size_code_snapshot} ({item.size_label_snapshot}) · SKU {item.sku_snapshot} · {item.quantity} ×{' '}
                                                <span className="tabular-nums">{formatRupiah(item.unit_price_rp)}</span>
                                            </p>
                                            {item.personalization && (
                                                <p className="mt-0.5 text-[13px] text-[#68463A]">
                                                    Ucapan: &ldquo;{item.personalization}&rdquo;
                                                </p>
                                            )}
                                        </div>
                                        <p className="font-semibold tabular-nums text-[#34251F]">
                                            {formatRupiah(item.line_total_rp)}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <dl className="mt-4 space-y-2 border-t border-[#E8DDD1] pt-4 text-[15px]">
                                <div className="flex justify-between">
                                    <dt className="text-[#68463A]">Subtotal</dt>
                                    <dd className="tabular-nums">{formatRupiah(order.subtotal_rp)}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-[#68463A]">Ongkos kirim</dt>
                                    <dd className="tabular-nums">{formatRupiah(order.delivery_fee_rp)}</dd>
                                </div>
                                <div className="flex justify-between border-t border-[#E8DDD1] pt-2 text-[17px] font-semibold">
                                    <dt>Total</dt>
                                    <dd className="tabular-nums">{formatRupiah(order.total_rp)}</dd>
                                </div>
                            </dl>
                        </section>
                    </div>

                    <div className="lg:col-span-4 space-y-6">
                        {isDemoSandbox && order.payment_status === 'pending' && (
                            <section className="rounded-[10px] border border-[#805522]/40 bg-[#FFFDFA] p-6 space-y-4">
                                <div>
                                    <p className="text-[12px] font-semibold uppercase tracking-wider text-[#805522]">
                                        Demo Payment Sandbox
                                    </p>
                                    <h2 className="mt-1 font-display text-[22px] font-semibold text-[#34251F]">
                                        Simulasi Pembayaran
                                    </h2>
                                    <p className="mt-1 text-[13px] text-[#68463A]">
                                        Tombol ini mengirim webhook bertanda tangan HMAC ke server untuk memverifikasi status pembayaran.
                                    </p>
                                    {order.expires_at && (
                                        <p className="mt-2 text-[13px] text-[#68463A]">
                                            Batas reservasi: {formatDateTime(order.expires_at)}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2.5">
                                    <Button
                                        size="md"
                                        loading={simulating}
                                        onClick={() => triggerSandbox('paid')}
                                        className="w-full"
                                    >
                                        Simulasikan Pembayaran Berhasil
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        disabled={simulating}
                                        onClick={() => triggerSandbox('failed')}
                                        className="w-full"
                                    >
                                        Simulasikan Gagal
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        disabled={simulating}
                                        onClick={() => triggerSandbox('expired')}
                                        className="w-full"
                                    >
                                        Simulasikan Kedaluwarsa
                                    </Button>
                                </div>
                            </section>
                        )}

                        <section className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6 space-y-3 text-[14px]">
                            <h2 className="font-display text-[22px] font-semibold text-[#34251F]">
                                Informasi Pengiriman
                            </h2>
                            <div>
                                <p className="text-[#68463A]">Penerima</p>
                                <p className="font-medium text-[#34251F]">{order.contact_name}</p>
                                <p className="text-[#68463A]">{order.contact_phone} · {order.contact_email}</p>
                            </div>
                            <div>
                                <p className="text-[#68463A]">Metode</p>
                                <p className="font-medium text-[#34251F]">{order.delivery_method_label}</p>
                                {order.address_snapshot && (
                                    <p className="mt-1 text-[#34251F]">{order.address_snapshot}</p>
                                )}
                            </div>
                            {order.requested_slot && (
                                <div>
                                    <p className="text-[#68463A]">Jadwal / Slot</p>
                                    <p className="font-medium text-[#34251F]">{order.requested_slot}</p>
                                </div>
                            )}
                            {order.notes && (
                                <div>
                                    <p className="text-[#68463A]">Catatan</p>
                                    <p className="text-[#34251F]">{order.notes}</p>
                                </div>
                            )}
                            {order.latest_payment && (
                                <div className="border-t border-[#E8DDD1] pt-3">
                                    <p className="text-[#68463A]">Referensi Pembayaran</p>
                                    <p className="font-mono text-[13px] text-[#34251F]">{order.latest_payment.external_ref}</p>
                                </div>
                            )}
                        </section>

                        <Link
                            href="/katalog"
                            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[8px] border border-[#E8DDD1] bg-[#FFFDFA] text-[14px] font-medium text-[#34251F] hover:border-[#68463A]"
                        >
                            Kembali ke Katalog
                        </Link>
                    </div>
                </div>
            </div>
        </StoreLayout>
    );
}
