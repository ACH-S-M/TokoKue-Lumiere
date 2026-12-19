import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import type { CartSummary } from '@/types';
import { StoreLayout } from '@/components/store/StoreLayout';
import { CartItemRow } from '@/components/store/CartItemRow';
import { OrderSummary } from '@/components/store/OrderSummary';
import { EmptyState } from '@/components/ui/EmptyState';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';

interface CartProps {
    cart: CartSummary;
}

export default function Cart({ cart }: CartProps) {
    const [confirming, setConfirming] = useState(false);

    const handleConfirmPrices = () => {
        setConfirming(true);
        router.post('/keranjang/konfirmasi-harga', {}, { onFinish: () => setConfirming(false) });
    };

    const canProceedToCheckout =
        cart.items.length > 0 && !cart.has_unavailable_items && !cart.has_price_changes;

    return (
        <StoreLayout>
            <Head title="Keranjang Belanja" />

            <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-8 lg:px-16 lg:py-12">
                <div className="border-b border-[#E8DDD1] pb-5">
                    <h1 className="font-display text-[36px] font-medium text-[#34251F] lg:text-[48px]">
                        Keranjang Belanja
                    </h1>
                </div>

                {cart.items.length === 0 ? (
                    <div className="mt-8">
                        <EmptyState
                            title="Keranjang Anda masih kosong"
                            description="Temukan kue favorit Anda dan pilih ukuran yang sesuai untuk perayaan Anda."
                            action={
                                <Link
                                    href="/katalog"
                                    className="inline-flex min-h-[48px] items-center justify-center rounded-[8px] bg-[#34251F] px-6 text-[15px] font-medium text-[#FAF6EF] hover:bg-[#49342C]"
                                >
                                    Jelajahi Koleksi
                                </Link>
                            }
                        />
                    </div>
                ) : (
                    <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
                        <div className="lg:col-span-8 space-y-4">
                            {cart.has_price_changes && (
                                <Alert tone="warning" title="Perubahan harga terdeteksi">
                                    <p>
                                        Harga salah satu atau beberapa varian telah diperbarui di katalog. Konfirmasi harga terbaru sebelum melanjutkan ke checkout.
                                    </p>
                                    <div className="mt-3">
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            loading={confirming}
                                            onClick={handleConfirmPrices}
                                        >
                                            Konfirmasi Harga Terbaru
                                        </Button>
                                    </div>
                                </Alert>
                            )}

                            {cart.has_unavailable_items && (
                                <Alert tone="danger" title="Ada item yang tidak tersedia">
                                    Hapus atau sesuaikan jumlah item yang melebihi stok sebelum melanjutkan checkout.
                                </Alert>
                            )}

                            <div className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] px-5">
                                {cart.items.map((item) => (
                                    <CartItemRow key={item.id} item={item} />
                                ))}
                            </div>
                        </div>

                        <div className="lg:col-span-4">
                            <OrderSummary
                                subtotalRp={cart.subtotal_rp}
                                itemCount={cart.total_quantity}
                                action={
                                    <div className="space-y-3">
                                        {canProceedToCheckout ? (
                                            <Link
                                                href="/checkout"
                                                className="inline-flex min-h-[50px] w-full items-center justify-center rounded-[8px] bg-[#34251F] px-6 text-[15px] font-medium text-[#FAF6EF] hover:bg-[#49342C]"
                                            >
                                                Lanjut ke Checkout
                                            </Link>
                                        ) : (
                                            <Button disabled size="lg" className="w-full">
                                                Selesaikan Penyesuaian Keranjang
                                            </Button>
                                        )}
                                        <Link
                                            href="/katalog"
                                            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[8px] border border-[#E8DDD1] text-[14px] font-medium text-[#34251F] hover:border-[#68463A]"
                                        >
                                            Tambah Kue Lainnya
                                        </Link>
                                    </div>
                                }
                            />
                        </div>
                    </div>
                )}
            </div>
        </StoreLayout>
    );
}
