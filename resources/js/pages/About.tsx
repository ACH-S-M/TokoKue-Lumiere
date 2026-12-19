import { Head, Link } from '@inertiajs/react';
import { StoreLayout } from '@/components/store/StoreLayout';

export default function About() {
    return (
        <StoreLayout>
            <Head title="Tentang Lumière" />

            <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8 lg:px-16 lg:py-16">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
                    <div className="lg:col-span-6 space-y-5">
                        <h1 className="font-display text-[40px] font-medium leading-[1.12] text-[#34251F] lg:text-[52px]">
                            Ketelitian rasa dari dapur patisserie modern.
                        </h1>
                        <p className="text-[16px] leading-[1.65] text-[#68463A]">
                            Lumière berawal dari keinginan menyajikan kue perayaan dengan komposisi yang jujur—menggunakan cokelat couverture, krim susu segar, dan buah pilihan tanpa rasa manis yang berlebihan.
                        </p>
                        <p className="text-[16px] leading-[1.65] text-[#68463A]">
                            Setiap kue tersedia dalam beberapa pilihan diameter dan estimasi porsi agar Anda dapat memesan tepat sesuai kebutuhan acara keluarga maupun perjamuan.
                        </p>
                        <div className="pt-2">
                            <Link
                                href="/katalog"
                                className="inline-flex min-h-[48px] items-center justify-center rounded-[8px] bg-[#34251F] px-6 text-[15px] font-medium text-[#FAF6EF] hover:bg-[#49342C]"
                            >
                                Lihat Koleksi Kue
                            </Link>
                        </div>
                    </div>

                    <div className="lg:col-span-6">
                        <div className="aspect-[4/5] max-w-md mx-auto overflow-hidden rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA]">
                            <img
                                src="/images/demo/basque-cheesecake-slice.png"
                                alt="Potongan Basque Burnt Cheesecake buatan dapur Lumière"
                                width={800}
                                height={1000}
                                className="h-full w-full object-cover"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </StoreLayout>
    );
}
