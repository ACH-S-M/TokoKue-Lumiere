import type { DeliveryZone } from '@/types';
import { formatRupiah } from '@/lib/format';
import { Select, Textarea } from '@/components/ui/Field';

interface DeliverySelectorProps {
    deliveryMethod: 'pickup' | 'delivery';
    deliveryZone: string;
    address: string;
    pickupAddress: string;
    zones: Record<string, DeliveryZone>;
    errors: Record<string, string>;
    onChangeMethod: (method: 'pickup' | 'delivery') => void;
    onChangeZone: (zone: string) => void;
    onChangeAddress: (address: string) => void;
}

export function DeliverySelector({
    deliveryMethod,
    deliveryZone,
    address,
    pickupAddress,
    zones,
    errors,
    onChangeMethod,
    onChangeZone,
    onChangeAddress,
}: DeliverySelectorProps) {
    return (
        <div className="space-y-4">
            <div role="radiogroup" aria-label="Metode pengambilan atau pengiriman" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                    type="button"
                    role="radio"
                    aria-checked={deliveryMethod === 'pickup'}
                    onClick={() => onChangeMethod('pickup')}
                    className={`rounded-[8px] border p-4 text-left transition-colors cursor-pointer ${
                        deliveryMethod === 'pickup'
                            ? 'border-[#34251F] bg-[#34251F] text-[#FAF6EF]'
                            : 'border-[#E8DDD1] bg-[#FFFDFA] text-[#34251F] hover:border-[#68463A]'
                    }`}
                >
                    <p className="font-semibold">Ambil di Toko (Pickup)</p>
                    <p className={`mt-1 text-[13px] ${deliveryMethod === 'pickup' ? 'text-[#FAF6EF]/80' : 'text-[#68463A]'}`}>
                        Tanpa ongkos kirim · Ambil langsung di atelier
                    </p>
                </button>

                <button
                    type="button"
                    role="radio"
                    aria-checked={deliveryMethod === 'delivery'}
                    onClick={() => onChangeMethod('delivery')}
                    className={`rounded-[8px] border p-4 text-left transition-colors cursor-pointer ${
                        deliveryMethod === 'delivery'
                            ? 'border-[#34251F] bg-[#34251F] text-[#FAF6EF]'
                            : 'border-[#E8DDD1] bg-[#FFFDFA] text-[#34251F] hover:border-[#68463A]'
                    }`}
                >
                    <p className="font-semibold">Kurir Lokal (Delivery)</p>
                    <p className={`mt-1 text-[13px] ${deliveryMethod === 'delivery' ? 'text-[#FAF6EF]/80' : 'text-[#68463A]'}`}>
                        Pengiriman dingin khusus kue wilayah Jabodetabek
                    </p>
                </button>
            </div>

            {deliveryMethod === 'pickup' ? (
                <div className="rounded-[8px] border border-[#E8DDD1] bg-[#FAF6EF] px-4 py-3 text-[14px] text-[#68463A]">
                    <p className="font-medium text-[#34251F]">Lokasi pengambilan:</p>
                    <p className="mt-0.5">{pickupAddress}</p>
                </div>
            ) : (
                <div className="space-y-4">
                    <Select
                        id="delivery_zone"
                        label="Zona pengiriman"
                        required
                        value={deliveryZone}
                        onChange={(e) => onChangeZone(e.target.value)}
                        error={errors.delivery_zone}
                    >
                        <option value="">Pilih zona pengiriman</option>
                        {Object.entries(zones).map(([key, zone]) => (
                            <option key={key} value={key}>
                                {zone.label} — {formatRupiah(zone.fee_rp)}
                            </option>
                        ))}
                    </Select>

                    <Textarea
                        id="address"
                        label="Alamat pengiriman lengkap"
                        required
                        value={address}
                        onChange={(e) => onChangeAddress(e.target.value)}
                        placeholder="Nama jalan, nomor rumah, RT/RW, patokan..."
                        error={errors.address}
                    />
                </div>
            )}
        </div>
    );
}
