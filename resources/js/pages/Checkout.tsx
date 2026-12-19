import { Head, router, useForm, usePage } from '@inertiajs/react';
import type { CartSummary, ProductionSlotData, SharedProps } from '@/types';
import { formatRupiah } from '@/lib/format';
import { StoreLayout } from '@/components/store/StoreLayout';
import { DeliverySelector } from '@/components/store/DeliverySelector';
import { OrderSummary } from '@/components/store/OrderSummary';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';

interface CheckoutProps {
    cart: CartSummary;
    productionSlots: ProductionSlotData[];
    idempotencyKey: string;
}

export default function Checkout({ cart, productionSlots, idempotencyKey }: CheckoutProps) {
    const { auth, store, errors: pageErrors } = usePage<SharedProps>().props;

    const { data, setData, post, processing, errors } = useForm({
        contact_name: auth.user?.name ?? '',
        contact_phone: '',
        contact_email: auth.user?.email ?? '',
        delivery_method: 'pickup' as 'pickup' | 'delivery',
        delivery_zone: '',
        address: '',
        production_slot_id: productionSlots[0]?.id ? String(productionSlots[0].id) : '',
        requested_slot: '',
        notes: '',
        checkout_idempotency_key: idempotencyKey,
        price_confirmation_hash: cart.price_confirmation_hash,
    });

    const deliveryFeeRp =
        data.delivery_method === 'delivery' && data.delivery_zone
            ? (store.delivery_zones[data.delivery_zone]?.fee_rp ?? 0)
            : 0;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (processing) {
            return;
        }
        post('/checkout');
    };

    const confirmPriceAndSync = () => {
        router.post('/keranjang/konfirmasi-harga', {}, {
            preserveScroll: true,
            onSuccess: () => {
                setData('price_confirmation_hash', cart.price_confirmation_hash);
            },
        });
    };

    return (
        <StoreLayout>
            <Head title="Checkout" />

            <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-8 lg:px-16 lg:py-12">
                <div className="border-b border-[#E8DDD1] pb-5">
                    <h1 className="font-display text-[36px] font-medium text-[#34251F] lg:text-[48px]">
                        Checkout
                    </h1>
                    <p className="mt-1 text-[14px] text-[#68463A]">
                        Pesan sebagai tamu atau menggunakan akun Anda. Total akhir dihitung dan divalidasi oleh server.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
                    <div className="lg:col-span-7 space-y-8">
                        {(pageErrors.checkout || pageErrors.price_confirmation) && (
                            <Alert tone="danger">
                                {pageErrors.checkout || pageErrors.price_confirmation}
                            </Alert>
                        )}

                        {cart.has_price_changes && (
                            <Alert tone="warning" title="Konfirmasi perubahan harga">
                                <p>
                                    Harga item di keranjang baru saja berubah. Konfirmasi harga terbaru agar checkout dapat diproses.
                                </p>
                                <div className="mt-3">
                                    <Button type="button" variant="secondary" size="sm" onClick={confirmPriceAndSync}>
                                        Konfirmasi Harga Terbaru
                                    </Button>
                                </div>
                            </Alert>
                        )}

                        <section className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6 space-y-4">
                            <h2 className="font-display text-[24px] font-semibold text-[#34251F]">1. Kontak Pemesan</h2>
                            <Input
                                id="contact_name"
                                label="Nama lengkap"
                                required
                                value={data.contact_name}
                                onChange={(e) => setData('contact_name', e.target.value)}
                                placeholder="Nama lengkap Anda"
                                error={errors.contact_name}
                            />
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Input
                                    id="contact_phone"
                                    label="Nomor telepon / WhatsApp"
                                    required
                                    value={data.contact_phone}
                                    onChange={(e) => setData('contact_phone', e.target.value)}
                                    placeholder="0812xxxxxxxx"
                                    error={errors.contact_phone}
                                />
                                <Input
                                    id="contact_email"
                                    label="Email"
                                    type="email"
                                    required
                                    value={data.contact_email}
                                    onChange={(e) => setData('contact_email', e.target.value)}
                                    placeholder="email@contoh.com"
                                    error={errors.contact_email}
                                />
                            </div>
                        </section>

                        <section className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6 space-y-4">
                            <h2 className="font-display text-[24px] font-semibold text-[#34251F]">
                                2. Pengambilan atau Pengiriman
                            </h2>
                            <DeliverySelector
                                deliveryMethod={data.delivery_method}
                                deliveryZone={data.delivery_zone}
                                address={data.address}
                                pickupAddress={store.pickup_address}
                                zones={store.delivery_zones}
                                errors={errors}
                                onChangeMethod={(method) => {
                                    setData((prev) => ({
                                        ...prev,
                                        delivery_method: method,
                                        delivery_zone: method === 'pickup' ? '' : prev.delivery_zone,
                                        address: method === 'pickup' ? '' : prev.address,
                                    }));
                                }}
                                onChangeZone={(zone) => setData('delivery_zone', zone)}
                                onChangeAddress={(addr) => setData('address', addr)}
                            />
                        </section>

                        <section className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6 space-y-4">
                            <h2 className="font-display text-[24px] font-semibold text-[#34251F]">
                                3. Jadwal &amp; Catatan
                            </h2>

                            {cart.has_made_to_order ? (
                                <Select
                                    id="production_slot_id"
                                    label="Slot tanggal produksi (wajib untuk produk Made to Order)"
                                    required
                                    value={data.production_slot_id}
                                    onChange={(e) => setData('production_slot_id', e.target.value)}
                                    error={errors.production_slot_id}
                                >
                                    <option value="">Pilih slot tanggal produksi</option>
                                    {productionSlots.map((slot) => (
                                        <option key={slot.id} value={slot.id}>
                                            {slot.slot_label} (sisa kapasitas {slot.remaining_capacity})
                                        </option>
                                    ))}
                                </Select>
                            ) : (
                                <Input
                                    id="requested_slot"
                                    label="Permintaan waktu ambil/kirim (opsional)"
                                    value={data.requested_slot}
                                    onChange={(e) => setData('requested_slot', e.target.value)}
                                    placeholder="Contoh: Besok pukul 14.00 WIB"
                                    error={errors.requested_slot}
                                />
                            )}

                            <Textarea
                                id="notes"
                                label="Catatan tambahan untuk dapur atau kurir (opsional)"
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                placeholder="Catatan lilin, kemasan, atau instruksi penerima..."
                                error={errors.notes}
                            />
                        </section>
                    </div>

                    <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
                        <div className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6">
                            <h2 className="font-display text-[22px] font-semibold text-[#34251F]">Item Dipesan</h2>
                            <ul className="mt-4 divide-y divide-[#E8DDD1]">
                                {cart.items.map((item) => (
                                    <li key={item.id} className="flex items-start justify-between gap-3 py-3 text-[14px]">
                                        <div>
                                            <p className="font-medium text-[#34251F]">
                                                {item.product_name} ({item.size_code}) × {item.quantity}
                                            </p>
                                            {item.personalization && (
                                                <p className="text-[12px] text-[#68463A]">
                                                    Ucapan: &ldquo;{item.personalization}&rdquo;
                                                </p>
                                            )}
                                        </div>
                                        <span className="font-medium tabular-nums text-[#34251F]">
                                            {formatRupiah(item.line_total_rp)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <OrderSummary
                            subtotalRp={cart.subtotal_rp}
                            deliveryFeeRp={deliveryFeeRp}
                            itemCount={cart.total_quantity}
                            action={
                                <div className="space-y-3">
                                    <Alert tone="info">
                                        Mode pembayaran: <strong>Demo Sandbox</strong>. Pesanan akan mengunci stok selama 30 menit dan Anda dapat menyimulasikan hasil pembayaran di halaman berikutnya.
                                    </Alert>
                                    <Button
                                        type="submit"
                                        size="lg"
                                        loading={processing}
                                        disabled={cart.has_unavailable_items || cart.has_price_changes}
                                        className="w-full"
                                    >
                                        Buat Pesanan &amp; Lanjut Bayar
                                    </Button>
                                </div>
                            }
                        />
                    </div>
                </form>
            </div>
        </StoreLayout>
    );
}
