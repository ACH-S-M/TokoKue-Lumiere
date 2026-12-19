import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import type { PaginatedData } from '@/types';
import { formatDateTime, formatRupiah, orderStatusTone, paymentStatusTone } from '@/lib/format';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface AdminOrderRow {
    order_number: string;
    contact_name: string;
    delivery_method_label: string;
    item_count: number;
    total_rp: number;
    order_status: string;
    order_status_label: string;
    payment_status: string;
    payment_status_label: string;
    created_at: string;
}

interface AdminOrdersIndexProps {
    orders: PaginatedData<AdminOrderRow>;
    filters: {
        search: string;
        order_status: string;
        payment_status: string;
    };
}

export default function Index({ orders, filters }: AdminOrdersIndexProps) {
    const [search, setSearch] = useState(filters.search);

    const applyFilter = (next: Partial<AdminOrdersIndexProps['filters']>) => {
        const merged = { ...filters, search, ...next };
        const params: Record<string, string> = {};
        if (merged.search.trim()) {
            params.search = merged.search.trim();
        }
        if (merged.order_status) {
            params.order_status = merged.order_status;
        }
        if (merged.payment_status) {
            params.payment_status = merged.payment_status;
        }
        router.get('/admin/pesanan', params, { preserveState: true, replace: true });
    };

    return (
        <AdminLayout title="Pesanan">
            <Head title="Admin Pesanan" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilter({ search });
                        }}
                        className="flex gap-2"
                    >
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nomor pesanan / nama..."
                            aria-label="Cari pesanan"
                            className="min-h-[40px] rounded-[8px] border border-[#E8DDD1] bg-[#FFFDFA] px-3 text-[14px]"
                        />
                        <Button type="submit" variant="secondary" size="sm">
                            Cari
                        </Button>
                    </form>

                    <select
                        aria-label="Filter status pesanan"
                        value={filters.order_status}
                        onChange={(e) => applyFilter({ order_status: e.target.value })}
                        className="min-h-[40px] rounded-[8px] border border-[#E8DDD1] bg-[#FFFDFA] px-3 text-[14px]"
                    >
                        <option value="">Semua status pesanan</option>
                        <option value="awaiting_payment">Menunggu Pembayaran</option>
                        <option value="confirmed">Dikonfirmasi</option>
                        <option value="preparing">Sedang Disiapkan</option>
                        <option value="ready_for_pickup">Siap Diambil</option>
                        <option value="out_for_delivery">Dalam Pengiriman</option>
                        <option value="completed">Selesai</option>
                        <option value="needs_reconciliation">Perlu Rekonsiliasi</option>
                        <option value="cancelled">Dibatalkan</option>
                    </select>

                    <select
                        aria-label="Filter status pembayaran"
                        value={filters.payment_status}
                        onChange={(e) => applyFilter({ payment_status: e.target.value })}
                        className="min-h-[40px] rounded-[8px] border border-[#E8DDD1] bg-[#FFFDFA] px-3 text-[14px]"
                    >
                        <option value="">Semua status bayar</option>
                        <option value="pending">Pending</option>
                        <option value="paid">Lunas</option>
                        <option value="failed">Gagal</option>
                        <option value="expired">Kedaluwarsa</option>
                    </select>
                </div>

                <div className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-5 overflow-x-auto">
                    <table className="w-full text-left text-[14px]">
                        <thead>
                            <tr className="border-b border-[#E8DDD1] text-[12px] text-[#68463A]">
                                <th className="py-2 pr-3 font-medium">No. Pesanan</th>
                                <th className="py-2 pr-3 font-medium">Pemesan</th>
                                <th className="py-2 pr-3 font-medium">Metode</th>
                                <th className="py-2 pr-3 font-medium">Total</th>
                                <th className="py-2 pr-3 font-medium">Pembayaran</th>
                                <th className="py-2 pr-3 font-medium">Fulfillment</th>
                                <th className="py-2 text-right font-medium">Detail</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8DDD1]">
                            {orders.data.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-8 text-center text-[#68463A]">
                                        Belum ada pesanan yang cocok dengan filter ini.
                                    </td>
                                </tr>
                            ) : (
                                orders.data.map((order) => (
                                    <tr key={order.order_number}>
                                        <td className="py-3 pr-3">
                                            <p className="font-mono text-[13px] font-medium text-[#34251F]">
                                                {order.order_number}
                                            </p>
                                            <p className="text-[12px] text-[#68463A]">{formatDateTime(order.created_at)}</p>
                                        </td>
                                        <td className="py-3 pr-3">{order.contact_name}</td>
                                        <td className="py-3 pr-3 text-[#68463A]">
                                            {order.delivery_method_label} ({order.item_count} kue)
                                        </td>
                                        <td className="py-3 pr-3 font-semibold tabular-nums">
                                            {formatRupiah(order.total_rp)}
                                        </td>
                                        <td className="py-3 pr-3">
                                            <Badge tone={paymentStatusTone(order.payment_status)}>
                                                {order.payment_status_label}
                                            </Badge>
                                        </td>
                                        <td className="py-3 pr-3">
                                            <Badge tone={orderStatusTone(order.order_status)}>
                                                {order.order_status_label}
                                            </Badge>
                                        </td>
                                        <td className="py-3 text-right">
                                            <Link
                                                href={`/admin/pesanan/${order.order_number}`}
                                                className="text-[13px] font-medium text-[#34251F] underline underline-offset-4"
                                            >
                                                Buka
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
