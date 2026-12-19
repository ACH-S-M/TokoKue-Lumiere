import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import type { CategorySummary, PaginatedData, ProductCardData } from '@/types';
import { StoreLayout } from '@/components/store/StoreLayout';
import { ProductGrid } from '@/components/store/ProductGrid';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';

interface CatalogProps {
    products: PaginatedData<ProductCardData>;
    categories: CategorySummary[];
    filters: {
        search: string;
        category: string;
        sort: string;
        available: boolean;
    };
}

export default function Catalog({ products, categories, filters }: CatalogProps) {
    const [search, setSearch] = useState(filters.search);

    const applyFilters = (next: Partial<CatalogProps['filters']>) => {
        const merged = { ...filters, search, ...next };
        const query: Record<string, string> = {};

        if (merged.search.trim()) {
            query.search = merged.search.trim();
        }
        if (merged.category) {
            query.category = merged.category;
        }
        if (merged.sort && merged.sort !== 'recommended') {
            query.sort = merged.sort;
        }
        if (merged.available) {
            query.available = '1';
        }

        router.get('/katalog', query, { preserveState: true, replace: true });
    };

    const resetFilters = () => {
        setSearch('');
        router.get('/katalog');
    };

    return (
        <StoreLayout>
            <Head title="Koleksi Kue" />

            <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-8 lg:px-16 lg:py-12">
                <div className="border-b border-[#E8DDD1] pb-6">
                    <h1 className="font-display text-[36px] font-medium leading-[1.12] text-[#34251F] lg:text-[48px]">
                        Koleksi Kue
                    </h1>
                    <p className="mt-2 max-w-xl text-[15px] text-[#68463A]">
                        Pilih kue untuk melihat detail ukuran, estimasi porsi, dan ketersediaan stok aktual.
                    </p>
                </div>

                <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-2" role="navigation" aria-label="Filter kategori">
                        <button
                            type="button"
                            onClick={() => applyFilters({ category: '' })}
                            className={`min-h-[40px] rounded-[6px] border px-3.5 text-[14px] font-medium transition-colors cursor-pointer ${
                                filters.category === ''
                                    ? 'border-[#34251F] bg-[#34251F] text-[#FAF6EF]'
                                    : 'border-[#E8DDD1] bg-[#FFFDFA] text-[#34251F] hover:border-[#68463A]'
                            }`}
                        >
                            Semua
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => applyFilters({ category: cat.slug })}
                                className={`min-h-[40px] rounded-[6px] border px-3.5 text-[14px] font-medium transition-colors cursor-pointer ${
                                    filters.category === cat.slug
                                        ? 'border-[#34251F] bg-[#34251F] text-[#FAF6EF]'
                                        : 'border-[#E8DDD1] bg-[#FFFDFA] text-[#34251F] hover:border-[#68463A]'
                                }`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                applyFilters({ search });
                            }}
                            className="flex gap-2"
                        >
                            <label htmlFor="catalog-search" className="sr-only">
                                Cari nama kue
                            </label>
                            <input
                                id="catalog-search"
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama kue..."
                                className="min-h-[42px] w-full rounded-[8px] border border-[#E8DDD1] bg-[#FFFDFA] px-3.5 text-[14px] text-[#34251F] placeholder:text-[#68463A]/60 sm:w-56"
                            />
                            <Button type="submit" variant="secondary" size="sm">
                                Cari
                            </Button>
                        </form>

                        <div className="flex items-center gap-3">
                            <label htmlFor="catalog-sort" className="sr-only">
                                Urutkan koleksi
                            </label>
                            <select
                                id="catalog-sort"
                                value={filters.sort}
                                onChange={(e) => applyFilters({ sort: e.target.value })}
                                className="min-h-[42px] rounded-[8px] border border-[#E8DDD1] bg-[#FFFDFA] px-3 text-[14px] text-[#34251F]"
                            >
                                <option value="recommended">Rekomendasi</option>
                                <option value="price_asc">Harga terendah</option>
                                <option value="price_desc">Harga tertinggi</option>
                            </select>

                            <label className="inline-flex min-h-[42px] items-center gap-2 text-[14px] text-[#34251F] cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={filters.available}
                                    onChange={(e) => applyFilters({ available: e.target.checked })}
                                    className="h-4 w-4 accent-[#34251F]"
                                />
                                <span>Tersedia saja</span>
                            </label>
                        </div>
                    </div>
                </div>

                <div className="mt-8">
                    {products.data.length === 0 ? (
                        <EmptyState
                            title="Belum ada kue yang sesuai"
                            description="Coba ubah kata kunci pencarian atau hapus filter kategori untuk melihat seluruh koleksi Lumière."
                            action={
                                <Button variant="secondary" onClick={resetFilters}>
                                    Reset Filter
                                </Button>
                            }
                        />
                    ) : (
                        <>
                            <ProductGrid products={products.data} />

                            {products.last_page > 1 && (
                                <nav aria-label="Navigasi halaman" className="mt-12 flex flex-wrap items-center justify-center gap-2">
                                    {products.links.map((link, idx) =>
                                        link.url ? (
                                            <Link
                                                key={idx}
                                                href={link.url}
                                                className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[6px] border px-3 text-[14px] ${
                                                    link.active
                                                        ? 'border-[#34251F] bg-[#34251F] text-[#FAF6EF]'
                                                        : 'border-[#E8DDD1] bg-[#FFFDFA] text-[#34251F] hover:border-[#68463A]'
                                                }`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ) : (
                                            <span
                                                key={idx}
                                                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center px-3 text-[14px] text-[#68463A]/50"
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ),
                                    )}
                                </nav>
                            )}
                        </>
                    )}
                </div>
            </div>
        </StoreLayout>
    );
}
