import { Link, usePage } from '@inertiajs/react';
import type { SharedProps } from '@/types';

export function StoreFooter() {
    const { store } = usePage<SharedProps>().props;

    return (
        <footer className="border-t border-[#E8DDD1] bg-[#FFFDFA]">
            <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8 lg:px-16 lg:py-16">
                <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
                    <div className="space-y-3">
                        <p className="font-display text-[26px] font-semibold tracking-[0.06em] text-[#34251F]">
                            {store.name}
                        </p>
                        <p className="text-[14px] leading-[1.6] text-[#68463A]">
                            Patisserie modern dengan fokus pada ketelitian rasa, tekstur kue yang bersih, dan
                            pilihan ukuran yang jelas untuk setiap perayaan.
                        </p>
                        <p className="text-[13px] text-[#805522]">{store.demo_notice}</p>
                    </div>

                    <div className="space-y-2.5 text-[14px] text-[#68463A]">
                        <h2 className="font-display text-[20px] font-semibold text-[#34251F]">Atelier &amp; Pickup</h2>
                        <p>{store.pickup_address}</p>
                        <p>Jam buka: {store.operating_hours}</p>
                        <p>Telepon: {store.contact_phone}</p>
                        <p>Email: {store.contact_email}</p>
                    </div>

                    <div className="space-y-2.5 text-[14px]">
                        <h2 className="font-display text-[20px] font-semibold text-[#34251F]">Jelajahi</h2>
                        <ul className="space-y-2 text-[#68463A]">
                            <li>
                                <Link href="/katalog" className="hover:text-[#34251F]">
                                    Koleksi Kue
                                </Link>
                            </li>
                            <li>
                                <Link href="/keranjang" className="hover:text-[#34251F]">
                                    Keranjang Belanja
                                </Link>
                            </li>
                            <li>
                                <Link href="/tentang" className="hover:text-[#34251F]">
                                    Tentang Atelier
                                </Link>
                            </li>
                            <li>
                                <Link href="/kontak" className="hover:text-[#34251F]">
                                    Kontak &amp; Pengiriman
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-10 border-t border-[#E8DDD1] pt-6 text-[13px] text-[#68463A] flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p>&copy; {new Date().getFullYear()} {store.name}. Merek &amp; data katalog demo.</p>
                    <p>Harga dalam Rupiah (IDR) dengan validasi stok di server.</p>
                </div>
            </div>
        </footer>
    );
}
