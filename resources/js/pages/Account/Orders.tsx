import { Head, Link } from '@inertiajs/react';
import type { PaginatedData } from '@/types';
import { formatDateTime, formatRupiah } from '@/lib/format';
import { StoreLayout } from '@/components/store/StoreLayout';
import { PaymentStatusBadge } from '@/components/store/PaymentStatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';

interface AccountOrderSummary {
    order_number: string;
    created_at: string;
    total_rp: number;
    item_count: number;
    order_status: string;
    order_status_label: string;
    payment_status: string;
    payment_status_label: string;
    delivery_method_label: string;
}

interface AccountOrdersProps {
    orders: PaginatedData<AccountOrderSummary>;
}

export default function Orders({ orders }: AccountOrdersProps) {
    return (
        <StoreLayout>
            <Head title="Pesanan Saya" />

            <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-8 lg:px-16 lg:py-12">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8DDD1] pb-5">
                    <div>
                        <h1 className="font-display text-[36px] font-medium text-[#34251F]">Pesanan Saya</h1>
                        <p className="mt-1 text-[14px] text-[#68463A]">Riwayat pemesanan akun Anda.</p>
                    </div>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="min-h-[40px] rounded-[8px] border border-[#E8DDD1] bg-[#FFFDFA] px-4 text-[14px] font-medium text-[#68463A] hover:text-[#34251F] cursor-pointer"
                    >
                        Keluar
                    </Link>
                </div>

                <div className="mt-8 space-y-4">
                    {orders.data.length === 0 ? (
                        <EmptyState
                            title="Belum ada pesanan"
                            description="Mulai pesan kue favorit Anda dari katalog Lumière."
                            action={
                                <Link
                                    href="/katalog"
                                    className="inline-flex min-h-[48px] items-center justify-center rounded-[8px] bg-[#34251F] px-6 text-[15px] font-medium text-[#FAF6EF]"
                                >
                                    Jelajahi Koleksi
                                </Link>
                            }
                        />
                    ) : (
                        orders.data.map((order) => (
                            <Link
                                key={order.order_number}
                                href={`/pesanan/${order.order_number}`}
                                className="flex flex-col justify-between gap-4 rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-5 transition-colors hover:border-[#68463A] sm:flex-row sm:items-center"
                            >
                                <div className="space-y-1.5">
                                    <p className="font-display text-[22px] font-semibold text-[#34251F]">
                                        {order.order_number}
                                    </p>
                                    <p className="text-[14px] text-[#68463A]">
                                        {formatDateTime(order.created_at)} · {order.item_count} kue · {order.delivery_method_label}
                                    </p>
                                    <PaymentStatusBadge
                                        paymentStatus={order.payment_status}
                                        paymentLabel={order.payment_status_label}
                                        orderStatus={order.order_status}
                                        orderLabel={order.order_status_label}
                                    />
                                </div>
                                <div className="text-left sm:text-right">
                                    <p className="text-[18px] font-semibold tabular-nums text-[#34251F]">
                                        {formatRupiah(order.total_rp)}
                                    </p>
                                    <span className="text-[13px] font-medium text-[#68463A]">Lihat detail</span>
                                </div>
                            </Link>
                        ))
                    )}
                </div>
            </div>
        </StoreLayout>
    );
}
