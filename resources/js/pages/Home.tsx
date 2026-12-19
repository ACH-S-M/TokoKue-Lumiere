import { Head, Link, usePage } from '@inertiajs/react';
import type { CategorySummary, ProductCardData, SharedProps } from '@/types';
import { StoreLayout } from '@/components/store/StoreLayout';
import { ProductGrid } from '@/components/store/ProductGrid';

interface HomeProps {
    categories: CategorySummary[];
    featuredProducts: ProductCardData[];
}

export default function Home({ categories, featuredProducts }: HomeProps) {
    const { store } = usePage<SharedProps>().props;

    return (
        <StoreLayout>
            <Head title="Beranda" />

            <section className="mx-auto max-w-[1280px] px-4 py-10 sm:px-8 lg:px-16 lg:py-16">
                <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
                    <div className="lg:col-span-5 space-y-6">
                        <h1 className="font-display text-[42px] font-medium leading-[1.05] tracking-[-0.01em] text-[#34251F] lg:text-[64px]">
                            Kue untuk merayakan setiap momen.
                        </h1>
                        <p className="max-w-md text-[16px] leading-[1.6] text-[#68463A]">
                            Dipanggang segar dalam jumlah terbatas setiap hari. Pilih rasa favorit Anda, lalu tentukan ukuran dan porsi yang paling sesuai dengan acara Anda.
                        </p>
                        <div className="pt-2">
                            <Link
                                href="/katalog"
                                className="inline-flex min-h-[50px] items-center justify-center rounded-[8px] bg-[#34251F] px-7 py-3 text-[15px] font-medium text-[#FAF6EF] transition-colors duration-150 hover:bg-[#49342C]"
                            >
                                Jelajahi Koleksi
                            </Link>
                        </div>
                    </div>

                    <div className="lg:col-span-7">
                        <div className="aspect-[3/2] w-full overflow-hidden rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA]">
                            <img
                                src="/images/demo/hero-patisserie.png"
                                alt="Belgian Chocolate Cake di atas cake stand keramik Lumière"
                                width={1200}
                                height={800}
                                fetchPriority="high"
                                className="h-full w-full object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8 lg:px-16 lg:py-16">
                <div className="flex items-baseline justify-between gap-4 border-b border-[#E8DDD1] pb-4">
                    <h2 className="font-display text-[30px] font-medium leading-[1.15] text-[#34251F] lg:text-[36px]">
                        Pilih Koleksi
                    </h2>
                    <Link href="/katalog" className="text-[14px] font-medium text-[#68463A] hover:text-[#34251F]">
                        Lihat semua
                    </Link>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
                    {categories.map((category) => (
                        <Link
                            key={category.id}
                            href={`/katalog?category=${category.slug}`}
                            className="group overflow-hidden rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] transition-colors duration-150 hover:border-[#68463A]"
                        >
                            <div className="aspect-[4/5] w-full overflow-hidden bg-[#FAF6EF]">
                                <img
                                    src={category.image_path ?? '/images/demo/belgian-chocolate-main.png'}
                                    alt={category.name}
                                    width={800}
                                    height={1000}
                                    loading="lazy"
                                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                                />
                            </div>
                            <div className="p-4">
                                <h3 className="font-display text-[22px] font-medium text-[#34251F]">
                                    {category.name}
                                </h3>
                                {category.description && (
                                    <p className="mt-1 line-clamp-2 text-[13px] text-[#68463A]">
                                        {category.description}
                                    </p>
                                )}
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8 lg:px-16 lg:py-16">
                <div className="flex items-baseline justify-between gap-4 border-b border-[#E8DDD1] pb-4">
                    <h2 className="font-display text-[30px] font-medium leading-[1.15] text-[#34251F] lg:text-[36px]">
                        Produk Pilihan
                    </h2>
                    <Link href="/katalog" className="text-[14px] font-medium text-[#68463A] hover:text-[#34251F]">
                        Semua kue
                    </Link>
                </div>

                <div className="mt-8">
                    <ProductGrid products={featuredProducts} />
                </div>
            </section>

            <section className="border-t border-[#E8DDD1] bg-[#FFFDFA]">
                <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8 lg:px-16 lg:py-16">
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12">
                        <div className="space-y-3">
                            <h2 className="font-display text-[28px] font-medium text-[#34251F]">
                                Pickup &amp; Pengiriman Terjaga
                            </h2>
                            <p className="text-[15px] leading-[1.6] text-[#68463A]">
                                Setiap kue dapat diambil langsung di atelier tanpa ongkos kirim, atau dikirim menggunakan kurir berpendingin untuk area Jabodetabek.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 text-[14px] text-[#68463A]">
                            <div>
                                <p className="font-semibold text-[#34251F]">Lokasi Atelier</p>
                                <p className="mt-1">{store.pickup_address}</p>
                                <p className="mt-1">{store.operating_hours}</p>
                            </div>
                            <div>
                                <p className="font-semibold text-[#34251F]">Satu Kue, Banyak Ukuran</p>
                                <p className="mt-1">
                                    Ukuran Small hingga Extra Large tersedia di halaman produk sesuai ketersediaan dapur aktual.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </StoreLayout>
    );
}
