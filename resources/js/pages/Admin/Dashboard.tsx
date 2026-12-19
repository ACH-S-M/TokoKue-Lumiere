import { Head, Link } from '@inertiajs/react';
import { formatRupiah } from '@/lib/format';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Badge } from '@/components/ui/Badge';

interface DashboardProps {
    metrics: {
        paid_revenue_rp: number;
        total_orders: number;
        awaiting_payment_count: number;
        active_fulfillment_count: number;
        reconciliation_count: number;
    };
    popularVariants: Array<{
        sku: string;
        product_name: string;
        size_code: string;
        total_qty: number;
        total_revenue_rp: number;
    }>;
    lowStockVariants: Array<{
        id: number;
        product_id: number;
        product_name: string;
        size_code: string;
        sku: string;
        stock_qty: number | null;
        reserved_qty: number;
        available_qty: number;
    }>;
}

export default function Dashboard({ metrics, popularVariants, lowStockVariants }: DashboardProps) {
    return (
        <AdminLayout title="Ringkasan Operasional">
            <Head title="Admin Ringkasan" />

            <div className="space-y-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-5">
                        <p className="text-[13px] text-[#68463A]">Omzet Dibayar</p>
                        <p className="mt-1 text-[26px] font-semibold tabular-nums text-[#34251F]">
                            {formatRupiah(metrics.paid_revenue_rp)}
                        </p>
                    </div>
                    <div className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-5">
                        <p className="text-[13px] text-[#68463A]">Pesanan Aktif Dapur</p>
                        <p className="mt-1 text-[26px] font-semibold tabular-nums text-[#34251F]">
                            {metrics.active_fulfillment_count}
                        </p>
                    </div>
                    <div className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-5">
                        <p className="text-[13px] text-[#68463A]">Menunggu Pembayaran</p>
                        <p className="mt-1 text-[26px] font-semibold tabular-nums text-[#34251F]">
                            {metrics.awaiting_payment_count}
                        </p>
                    </div>
                    <div className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-5">
                        <p className="text-[13px] text-[#68463A]">Perlu Rekonsiliasi</p>
                        <p className={`mt-1 text-[26px] font-semibold tabular-nums ${metrics.reconciliation_count > 0 ? 'text-[#805522]' : 'text-[#34251F]'}`}>
                            {metrics.reconciliation_count}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <section className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6">
                        <div className="flex items-center justify-between">
                            <h2 className="font-display text-[22px] font-semibold text-[#34251F]">
                                Varian Stok Rendah (≤ 3)
                            </h2>
                            <Link href="/admin/produk" className="text-[13px] font-medium text-[#68463A] hover:text-[#34251F]">
                                Kelola produk
                            </Link>
                        </div>

                        {lowStockVariants.length === 0 ? (
                            <p className="mt-4 text-[14px] text-[#68463A]">
                                Semua varian ready stock memiliki ketersediaan di atas 3 kue.
                            </p>
                        ) : (
                            <div className="mt-4 overflow-x-auto">
                                <table className="w-full text-left text-[14px]">
                                    <thead>
                                        <tr className="border-b border-[#E8DDD1] text-[12px] text-[#68463A]">
                                            <th className="py-2 pr-3 font-medium">Produk &amp; Ukuran</th>
                                            <th className="py-2 pr-3 font-medium">SKU</th>
                                            <th className="py-2 text-right font-medium">Tersedia</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E8DDD1]">
                                        {lowStockVariants.map((variant) => (
                                            <tr key={variant.id}>
                                                <td className="py-2.5 pr-3">
                                                    <Link
                                                        href={`/admin/produk/${variant.product_id}/edit`}
                                                        className="font-medium text-[#34251F] hover:underline"
                                                    >
                                                        {variant.product_name} ({variant.size_code})
                                                    </Link>
                                                </td>
                                                <td className="py-2.5 pr-3 font-mono text-[13px] text-[#68463A]">
                                                    {variant.sku}
                                                </td>
                                                <td className="py-2.5 text-right">
                                                    <Badge tone={variant.available_qty === 0 ? 'danger' : 'warning'}>
                                                        {variant.available_qty}
                                                    </Badge>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>

                    <section className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6">
                        <div className="flex items-center justify-between">
                            <h2 className="font-display text-[22px] font-semibold text-[#34251F]">
                                Varian Terlaris (Lunas)
                            </h2>
                            <Link href="/admin/pesanan" className="text-[13px] font-medium text-[#68463A] hover:text-[#34251F]">
                                Lihat pesanan
                            </Link>
                        </div>

                        {popularVariants.length === 0 ? (
                            <p className="mt-4 text-[14px] text-[#68463A]">
                                Belum ada pesanan berstatus lunas untuk dihitung.
                            </p>
                        ) : (
                            <div className="mt-4 overflow-x-auto">
                                <table className="w-full text-left text-[14px]">
                                    <thead>
                                        <tr className="border-b border-[#E8DDD1] text-[12px] text-[#68463A]">
                                            <th className="py-2 pr-3 font-medium">Produk &amp; Ukuran</th>
                                            <th className="py-2 pr-3 text-right font-medium">Terjual</th>
                                            <th className="py-2 text-right font-medium">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E8DDD1]">
                                        {popularVariants.map((row) => (
                                            <tr key={row.sku}>
                                                <td className="py-2.5 pr-3">
                                                    <p className="font-medium text-[#34251F]">
                                                        {row.product_name} ({row.size_code})
                                                    </p>
                                                    <p className="font-mono text-[12px] text-[#68463A]">{row.sku}</p>
                                                </td>
                                                <td className="py-2.5 pr-3 text-right tabular-nums">{row.total_qty}</td>
                                                <td className="py-2.5 text-right font-semibold tabular-nums">
                                                    {formatRupiah(row.total_revenue_rp)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </AdminLayout>
    );
}
