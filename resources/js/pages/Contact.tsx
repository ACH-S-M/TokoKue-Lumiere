import { Head, usePage } from '@inertiajs/react';
import type { SharedProps } from '@/types';
import { formatRupiah } from '@/lib/format';
import { StoreLayout } from '@/components/store/StoreLayout';

export default function Contact() {
    const { store } = usePage<SharedProps>().props;

    return (
        <StoreLayout>
            <Head title="Kontak & Pengiriman" />

            <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8 lg:px-16 lg:py-16">
                <div className="max-w-2xl space-y-3 border-b border-[#E8DDD1] pb-6">
                    <h1 className="font-display text-[40px] font-medium leading-[1.12] text-[#34251F] lg:text-[48px]">
                        Kontak &amp; Pengiriman
                    </h1>
                    <p className="text-[15px] text-[#68463A]">
                        Informasi operasional atelier dan cakupan pengiriman kurir lokal. ({store.demo_notice})
                    </p>
                </div>

                <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
                    <section className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6 space-y-4">
                        <h2 className="font-display text-[24px] font-semibold text-[#34251F]">Atelier &amp; Jam Buka</h2>
                        <dl className="space-y-3 text-[15px]">
                            <div>
                                <dt className="text-[#68463A]">Alamat Pickup</dt>
                                <dd className="font-medium text-[#34251F]">{store.pickup_address}</dd>
                            </div>
                            <div>
                                <dt className="text-[#68463A]">Jam Operasional</dt>
                                <dd className="font-medium text-[#34251F]">{store.operating_hours}</dd>
                            </div>
                            <div>
                                <dt className="text-[#68463A]">Telepon</dt>
                                <dd className="font-medium text-[#34251F]">{store.contact_phone}</dd>
                            </div>
                            <div>
                                <dt className="text-[#68463A]">Email</dt>
                                <dd className="font-medium text-[#34251F]">{store.contact_email}</dd>
                            </div>
                        </dl>
                    </section>

                    <section className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6 space-y-4">
                        <h2 className="font-display text-[24px] font-semibold text-[#34251F]">Zona Pengiriman Kurir</h2>
                        <ul className="divide-y divide-[#E8DDD1] text-[15px]">
                            {Object.entries(store.delivery_zones).map(([key, zone]) => (
                                <li key={key} className="flex items-center justify-between py-3">
                                    <span className="text-[#34251F]">{zone.label}</span>
                                    <span className="font-semibold tabular-nums text-[#34251F]">
                                        {formatRupiah(zone.fee_rp)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </div>
        </StoreLayout>
    );
}
