import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import type { PaginatedData } from '@/types';
import { formatRupiah } from '@/lib/format';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';

interface AdminProductRow {
    id: number;
    name: string;
    slug: string;
    category_name: string;
    image_url: string;
    fulfillment_mode: string;
    is_featured: boolean;
    is_active: boolean;
    archived_at: string | null;
    variants_count: number;
    starting_price_rp: number | null;
}

interface AdminProductsIndexProps {
    products: PaginatedData<AdminProductRow>;
    categories: Array<{ id: number; name: string }>;
    filters: {
        search: string;
        category_id: string;
        status: string;
    };
}

export default function Index({ products, categories, filters }: AdminProductsIndexProps) {
    const [search, setSearch] = useState(filters.search);
    const [archiveTarget, setArchiveTarget] = useState<AdminProductRow | null>(null);

    const applyFilter = (next: Partial<AdminProductsIndexProps['filters']>) => {
        const merged = { ...filters, search, ...next };
        const params: Record<string, string> = {};
        if (merged.search.trim()) {
            params.search = merged.search.trim();
        }
        if (merged.category_id) {
            params.category_id = merged.category_id;
        }
        if (merged.status && merged.status !== 'active') {
            params.status = merged.status;
        }
        router.get('/admin/produk', params, { preserveState: true, replace: true });
    };

    const confirmArchive = () => {
        if (!archiveTarget) {
            return;
        }
        router.post(`/admin/produk/${archiveTarget.id}/arsip`, {}, {
            preserveScroll: true,
            onFinish: () => setArchiveTarget(null),
        });
    };

    return (
        <AdminLayout title="Produk & Varian">
            <Head title="Admin Produk" />

            <div className="space-y-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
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
                                placeholder="Cari produk..."
                                aria-label="Cari produk"
                                className="min-h-[40px] rounded-[8px] border border-[#E8DDD1] bg-[#FFFDFA] px-3 text-[14px]"
                            />
                            <Button type="submit" variant="secondary" size="sm">
                                Cari
                            </Button>
                        </form>

                        <select
                            aria-label="Filter kategori"
                            value={filters.category_id}
                            onChange={(e) => applyFilter({ category_id: e.target.value })}
                            className="min-h-[40px] rounded-[8px] border border-[#E8DDD1] bg-[#FFFDFA] px-3 text-[14px]"
                        >
                            <option value="">Semua kategori</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={String(cat.id)}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>

                        <select
                            aria-label="Filter status produk"
                            value={filters.status}
                            onChange={(e) => applyFilter({ status: e.target.value })}
                            className="min-h-[40px] rounded-[8px] border border-[#E8DDD1] bg-[#FFFDFA] px-3 text-[14px]"
                        >
                            <option value="active">Aktif</option>
                            <option value="archived">Diarsipkan</option>
                            <option value="all">Semua</option>
                        </select>
                    </div>

                    <Link
                        href="/admin/produk/buat"
                        className="inline-flex min-h-[42px] items-center justify-center rounded-[8px] bg-[#34251F] px-5 text-[14px] font-medium text-[#FAF6EF] hover:bg-[#49342C]"
                    >
                        Tambah Produk
                    </Link>
                </div>

                <div className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-5 overflow-x-auto">
                    <table className="w-full text-left text-[14px]">
                        <thead>
                            <tr className="border-b border-[#E8DDD1] text-[12px] text-[#68463A]">
                                <th className="py-2 pr-3 font-medium">Produk</th>
                                <th className="py-2 pr-3 font-medium">Kategori</th>
                                <th className="py-2 pr-3 font-medium">Varian</th>
                                <th className="py-2 pr-3 font-medium">Mulai Dari</th>
                                <th className="py-2 pr-3 font-medium">Status</th>
                                <th className="py-2 text-right font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8DDD1]">
                            {products.data.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-8 text-center text-[#68463A]">
                                        Tidak ada produk pada filter ini.
                                    </td>
                                </tr>
                            ) : (
                                products.data.map((product) => (
                                    <tr key={product.id}>
                                        <td className="py-3 pr-3">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={product.image_url}
                                                    alt={product.name}
                                                    width={48}
                                                    height={60}
                                                    className="h-12 w-10 rounded-[6px] object-cover border border-[#E8DDD1]"
                                                />
                                                <div>
                                                    <p className="font-medium text-[#34251F]">{product.name}</p>
                                                    <p className="text-[12px] text-[#68463A]">
                                                        {product.fulfillment_mode === 'made_to_order' ? 'Made to order' : 'Ready stock'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3 pr-3 text-[#68463A]">{product.category_name}</td>
                                        <td className="py-3 pr-3 tabular-nums">{product.variants_count} ukuran</td>
                                        <td className="py-3 pr-3 font-semibold tabular-nums">
                                            {product.starting_price_rp !== null ? formatRupiah(product.starting_price_rp) : '—'}
                                        </td>
                                        <td className="py-3 pr-3">
                                            {product.archived_at ? (
                                                <Badge tone="neutral">Diarsipkan</Badge>
                                            ) : product.is_active ? (
                                                <Badge tone="success">Aktif</Badge>
                                            ) : (
                                                <Badge tone="warning">Draft</Badge>
                                            )}
                                        </td>
                                        <td className="py-3 text-right space-x-3 whitespace-nowrap">
                                            <Link
                                                href={`/admin/produk/${product.id}/edit`}
                                                className="text-[13px] font-medium text-[#34251F] underline underline-offset-4"
                                            >
                                                Kelola
                                            </Link>
                                            {product.archived_at ? (
                                                <button
                                                    type="button"
                                                    onClick={() => router.post(`/admin/produk/${product.id}/pulihkan`, {}, { preserveScroll: true })}
                                                    className="text-[13px] font-medium text-[#35664B] underline underline-offset-4 cursor-pointer"
                                                >
                                                    Pulihkan
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => setArchiveTarget(product)}
                                                    className="text-[13px] font-medium text-[#A52E37] underline underline-offset-4 cursor-pointer"
                                                >
                                                    Arsipkan
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Dialog
                open={archiveTarget !== null}
                onClose={() => setArchiveTarget(null)}
                title="Arsipkan produk?"
            >
                <p className="text-[14px] text-[#68463A]">
                    Produk <strong>{archiveTarget?.name}</strong> tidak akan tampil di katalog, namun histori pesanan pelanggan tetap aman terbaca.
                </p>
                <div className="mt-5 flex justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setArchiveTarget(null)}>
                        Batal
                    </Button>
                    <Button variant="danger" size="sm" onClick={confirmArchive}>
                        Arsipkan Produk
                    </Button>
                </div>
            </Dialog>
        </AdminLayout>
    );
}
