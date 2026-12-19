import { useMemo, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import type { ProductCardData, ProductImageData, ProductVariantData, SharedProps } from '@/types';
import { formatRupiah } from '@/lib/format';
import { StoreLayout } from '@/components/store/StoreLayout';
import { ProductGallery } from '@/components/store/ProductGallery';
import { VariantSelector } from '@/components/store/VariantSelector';
import { QuantityStepper } from '@/components/store/QuantityStepper';
import { ProductGrid } from '@/components/store/ProductGrid';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { Alert } from '@/components/ui/Alert';

interface ProductDetailProps {
    product: {
        id: number;
        name: string;
        slug: string;
        description: string;
        allergen_info: string | null;
        fulfillment_mode: 'ready_stock' | 'made_to_order';
        lead_time_hours: number;
        category: {
            name: string;
            slug: string;
        };
        images: ProductImageData[];
        variants: ProductVariantData[];
        starting_price_rp: number | null;
        has_available_variant: boolean;
    };
    relatedProducts: ProductCardData[];
    canonicalUrl: string;
}

export default function ProductDetail({ product, relatedProducts, canonicalUrl }: ProductDetailProps) {
    const { errors } = usePage<SharedProps>().props;
    const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [personalization, setPersonalization] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const selectedVariant = useMemo(
        () => product.variants.find((v) => v.id === selectedVariantId) ?? null,
        [product.variants, selectedVariantId],
    );

    const maxQty = useMemo(() => {
        if (!selectedVariant) {
            return 1;
        }
        if (product.fulfillment_mode === 'made_to_order') {
            return 10;
        }
        return Math.max(1, selectedVariant.available_qty ?? 1);
    }, [selectedVariant, product.fulfillment_mode]);

    const handleSelectVariant = (variant: ProductVariantData) => {
        setSelectedVariantId(variant.id);
        const cap = product.fulfillment_mode === 'made_to_order' ? 10 : (variant.available_qty ?? 1);
        if (quantity > cap) {
            setQuantity(Math.max(1, cap));
        }
    };

    const canSubmit = Boolean(selectedVariant && selectedVariant.is_available && !submitting);

    const handleAddToCart = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!selectedVariant || !selectedVariant.is_available) {
            return;
        }

        setSubmitting(true);
        router.post(
            '/keranjang/items',
            {
                variant_id: selectedVariant.id,
                quantity,
                personalization: personalization.trim() || null,
            },
            {
                preserveScroll: true,
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const displayedPrice = selectedVariant ? selectedVariant.price_rp : product.starting_price_rp;
    const lineSubtotal = selectedVariant ? selectedVariant.price_rp * quantity : null;

    const jsonLd = useMemo(() => {
        const prices = product.variants.filter((v) => v.is_available).map((v) => v.price_rp);
        const lowPrice = prices.length > 0 ? Math.min(...prices) : product.starting_price_rp;
        const highPrice = prices.length > 0 ? Math.max(...prices) : product.starting_price_rp;

        return JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: product.name,
            description: product.description,
            category: product.category.name,
            url: canonicalUrl,
            offers: {
                '@type': 'AggregateOffer',
                priceCurrency: 'IDR',
                lowPrice,
                highPrice,
                offerCount: product.variants.length,
                availability: product.has_available_variant
                    ? 'https://schema.org/InStock'
                    : 'https://schema.org/OutOfStock',
            },
        });
    }, [product, canonicalUrl]);

    return (
        <StoreLayout bottomPadding={true}>
            <Head title={product.name}>
                <meta name="description" content={product.description} />
                <link rel="canonical" href={canonicalUrl} />
                <script type="application/ld+json">{jsonLd}</script>
            </Head>

            <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-8 lg:px-16 lg:py-12">
                <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-[14px] text-[#68463A]">
                    <Link href="/" className="hover:text-[#34251F]">Beranda</Link>
                    <span aria-hidden="true">/</span>
                    <Link href="/katalog" className="hover:text-[#34251F]">Katalog</Link>
                    <span aria-hidden="true">/</span>
                    <Link href={`/katalog?category=${product.category.slug}`} className="hover:text-[#34251F]">
                        {product.category.name}
                    </Link>
                    <span aria-hidden="true">/</span>
                    <span className="text-[#34251F]">{product.name}</span>
                </nav>

                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                    <div className="lg:col-span-7">
                        <ProductGallery images={product.images} productName={product.name} />
                    </div>

                    <div className="lg:col-span-5">
                        <form onSubmit={handleAddToCart} className="space-y-6">
                            <div className="border-b border-[#E8DDD1] pb-5">
                                <p className="text-[14px] text-[#68463A]">{product.category.name}</p>
                                <h1 className="mt-1 font-display text-[36px] font-medium leading-[1.12] text-[#34251F] lg:text-[44px]">
                                    {product.name}
                                </h1>

                                <p className="mt-3 text-[26px] font-semibold tabular-nums text-[#34251F] lg:text-[28px]" aria-live="polite">
                                    {selectedVariant
                                        ? formatRupiah(displayedPrice)
                                        : displayedPrice !== null
                                          ? `Mulai dari ${formatRupiah(displayedPrice)}`
                                          : 'Belum tersedia'}
                                </p>

                                <p className="mt-3 text-[15px] leading-[1.6] text-[#68463A]">
                                    {product.description}
                                </p>
                            </div>

                            {product.allergen_info && (
                                <div className="rounded-[8px] border border-[#E8DDD1] bg-[#FFFDFA] px-4 py-3 text-[14px] text-[#68463A]">
                                    <span className="font-semibold text-[#34251F]">Informasi alergen: </span>
                                    {product.allergen_info}
                                </div>
                            )}

                            <VariantSelector
                                variants={product.variants}
                                selectedVariantId={selectedVariantId}
                                fulfillmentMode={product.fulfillment_mode}
                                onSelect={handleSelectVariant}
                                error={errors.variant_id}
                            />

                            {selectedVariant && (
                                <div className="rounded-[8px] border border-[#E8DDD1] bg-[#FFFDFA] px-4 py-3 text-[14px] text-[#68463A] space-y-1">
                                    <p className="font-medium text-[#34251F]">
                                        {selectedVariant.size_label} ({selectedVariant.size_code}) · SKU {selectedVariant.sku}
                                    </p>
                                    <p>
                                        {[
                                            selectedVariant.diameter_cm ? `Diameter ${selectedVariant.diameter_cm} cm` : null,
                                            selectedVariant.serving_label ? `Estimasi ${selectedVariant.serving_label}` : null,
                                            product.fulfillment_mode === 'ready_stock'
                                                ? `Stok tersedia: ${selectedVariant.available_qty ?? 0}`
                                                : `Preorder · waktu produksi ${product.lead_time_hours} jam`,
                                        ]
                                            .filter(Boolean)
                                            .join(' · ')}
                                    </p>
                                </div>
                            )}

                            <Input
                                id="personalization"
                                label="Ucapan pada kue (opsional)"
                                value={personalization}
                                onChange={(e) => setPersonalization(e.target.value)}
                                maxLength={120}
                                placeholder="Contoh: Selamat Ulang Tahun Ibu"
                                hint="Maksimal 120 karakter. Ditulis di atas pelat cokelat."
                                error={errors.personalization}
                            />

                            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E8DDD1] pt-5">
                                <div className="space-y-1">
                                    <span className="block text-[13px] font-medium text-[#68463A]">Jumlah</span>
                                    <QuantityStepper
                                        value={quantity}
                                        max={maxQty}
                                        disabled={!selectedVariant || !selectedVariant.is_available}
                                        onChange={setQuantity}
                                    />
                                </div>

                                <div className="text-right" aria-live="polite">
                                    <span className="block text-[13px] text-[#68463A]">Subtotal item</span>
                                    <span className="text-[22px] font-semibold tabular-nums text-[#34251F]">
                                        {lineSubtotal !== null ? formatRupiah(lineSubtotal) : '—'}
                                    </span>
                                </div>
                            </div>

                            {!product.has_available_variant ? (
                                <Alert tone="danger">
                                    Semua ukuran untuk kue ini sedang habis. Silakan cek koleksi kue lainnya.
                                </Alert>
                            ) : !selectedVariant ? (
                                <p className="text-[13px] text-[#68463A]">
                                    Pilih salah satu ukuran di atas sebelum menambahkan ke keranjang.
                                </p>
                            ) : null}

                            <div className="space-y-3">
                                <Button
                                    type="submit"
                                    size="lg"
                                    loading={submitting}
                                    disabled={!canSubmit}
                                    className="w-full"
                                >
                                    {selectedVariant ? 'Tambahkan ke Keranjang' : 'Pilih Ukuran Terlebih Dahulu'}
                                </Button>
                                <p className="text-[13px] text-[#68463A]">
                                    {product.fulfillment_mode === 'made_to_order'
                                        ? `Made to order: disiapkan segar dengan lead time ${product.lead_time_hours} jam sesuai slot produksi.`
                                        : 'Ready stock: tersedia untuk pickup di atelier atau pengiriman kurir dingin hari yang sama.'}
                                </p>
                            </div>
                        </form>
                    </div>
                </div>

                {relatedProducts.length > 0 && (
                    <section className="mt-16 border-t border-[#E8DDD1] pt-12">
                        <h2 className="font-display text-[30px] font-medium text-[#34251F]">Koleksi Lainnya</h2>
                        <div className="mt-6">
                            <ProductGrid products={relatedProducts} />
                        </div>
                    </section>
                )}
            </div>

            <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E8DDD1] bg-[#FFFDFA] px-4 py-3 lg:hidden">
                <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4">
                    <div>
                        <p className="text-[12px] text-[#68463A]">
                            {selectedVariant ? `Ukuran ${selectedVariant.size_code} · ${quantity} kue` : 'Pilih ukuran'}
                        </p>
                        <p className="text-[17px] font-semibold tabular-nums text-[#34251F]">
                            {lineSubtotal !== null
                                ? formatRupiah(lineSubtotal)
                                : displayedPrice !== null
                                  ? `Mulai ${formatRupiah(displayedPrice)}`
                                  : 'Habis'}
                        </p>
                    </div>
                    <Button
                        type="button"
                        size="md"
                        loading={submitting}
                        disabled={!canSubmit}
                        onClick={() => handleAddToCart()}
                    >
                        Tambah
                    </Button>
                </div>
            </div>
        </StoreLayout>
    );
}
