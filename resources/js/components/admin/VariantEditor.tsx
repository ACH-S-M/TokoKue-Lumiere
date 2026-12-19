import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { formatRupiah } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { Badge } from '@/components/ui/Badge';
import { Dialog } from '@/components/ui/Dialog';

export interface AdminVariantRow {
    id: number;
    size_code: string;
    size_label: string;
    sku: string;
    diameter_cm: number | null;
    serving_label: string | null;
    price_rp: number;
    stock_qty: number | null;
    reserved_qty: number;
    is_active: boolean;
    archived_at: string | null;
    sort_order: number;
    has_order_history: boolean;
}

interface VariantEditorProps {
    productId: number;
    fulfillmentMode: 'ready_stock' | 'made_to_order';
    variants: AdminVariantRow[];
}

export function VariantEditor({ productId, fulfillmentMode, variants }: VariantEditorProps) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [archiveTarget, setArchiveTarget] = useState<AdminVariantRow | null>(null);

    const createForm = useForm({
        size_code: '',
        size_label: '',
        sku: '',
        diameter_cm: '',
        serving_label: '',
        price_rp: '',
        stock_qty: fulfillmentMode === 'ready_stock' ? '0' : '',
        is_active: true,
        sort_order: String(variants.length + 1),
    });

    const editForm = useForm({
        size_code: '',
        size_label: '',
        sku: '',
        diameter_cm: '',
        serving_label: '',
        price_rp: '',
        stock_qty: '',
        is_active: true,
        sort_order: '0',
    });

    const submitCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post(`/admin/produk/${productId}/varian`, {
            preserveScroll: true,
            onSuccess: () => {
                createForm.reset();
                createForm.setData({
                    size_code: '',
                    size_label: '',
                    sku: '',
                    diameter_cm: '',
                    serving_label: '',
                    price_rp: '',
                    stock_qty: fulfillmentMode === 'ready_stock' ? '0' : '',
                    is_active: true,
                    sort_order: String(variants.length + 2),
                });
            },
        });
    };

    const startEdit = (variant: AdminVariantRow) => {
        setEditingId(variant.id);
        editForm.setData({
            size_code: variant.size_code,
            size_label: variant.size_label,
            sku: variant.sku,
            diameter_cm: variant.diameter_cm !== null ? String(variant.diameter_cm) : '',
            serving_label: variant.serving_label ?? '',
            price_rp: String(variant.price_rp),
            stock_qty: variant.stock_qty !== null ? String(variant.stock_qty) : '',
            is_active: variant.is_active,
            sort_order: String(variant.sort_order),
        });
    };

    const submitEdit = (e: React.FormEvent, variantId: number) => {
        e.preventDefault();
        editForm.patch(`/admin/varian/${variantId}`, {
            preserveScroll: true,
            onSuccess: () => setEditingId(null),
        });
    };

    const confirmArchive = () => {
        if (!archiveTarget) {
            return;
        }
        router.post(`/admin/varian/${archiveTarget.id}/arsip`, {}, {
            preserveScroll: true,
            onFinish: () => setArchiveTarget(null),
        });
    };

    return (
        <section className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6 space-y-6">
            <div>
                <h2 className="font-display text-[24px] font-semibold text-[#34251F]">Varian Ukuran</h2>
                <p className="mt-1 text-[14px] text-[#68463A]">
                    Tambahkan atau ubah ukuran (misalnya XS, S, M, L, XL) untuk produk ini tanpa menduplikasi produk.
                </p>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[14px]">
                    <thead>
                        <tr className="border-b border-[#E8DDD1] text-[13px] text-[#68463A]">
                            <th className="py-2.5 pr-3 font-medium">Ukuran</th>
                            <th className="py-2.5 pr-3 font-medium">SKU</th>
                            <th className="py-2.5 pr-3 font-medium">Dimensi / Porsi</th>
                            <th className="py-2.5 pr-3 font-medium">Harga</th>
                            <th className="py-2.5 pr-3 font-medium">Stok / Mode</th>
                            <th className="py-2.5 pr-3 font-medium">Status</th>
                            <th className="py-2.5 text-right font-medium">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8DDD1]">
                        {variants.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="py-6 text-center text-[#68463A]">
                                    Belum ada varian ukuran. Tambahkan varian pertama di bawah ini.
                                </td>
                            </tr>
                        ) : (
                            variants.map((variant) => (
                                <tr key={variant.id}>
                                    <td className="py-3 pr-3 font-medium text-[#34251F]">
                                        {variant.size_code} · {variant.size_label}
                                    </td>
                                    <td className="py-3 pr-3 font-mono text-[13px]">{variant.sku}</td>
                                    <td className="py-3 pr-3 text-[#68463A]">
                                        {[
                                            variant.diameter_cm ? `${variant.diameter_cm} cm` : null,
                                            variant.serving_label,
                                        ]
                                            .filter(Boolean)
                                            .join(' · ') || '—'}
                                    </td>
                                    <td className="py-3 pr-3 font-semibold tabular-nums">
                                        {formatRupiah(variant.price_rp)}
                                    </td>
                                    <td className="py-3 pr-3 tabular-nums">
                                        {fulfillmentMode === 'made_to_order'
                                            ? 'Made to order'
                                            : `${variant.stock_qty ?? 0} (ditahan ${variant.reserved_qty})`}
                                    </td>
                                    <td className="py-3 pr-3">
                                        {variant.archived_at ? (
                                            <Badge tone="neutral">Diarsipkan</Badge>
                                        ) : variant.is_active ? (
                                            <Badge tone="success">Aktif</Badge>
                                        ) : (
                                            <Badge tone="warning">Nonaktif</Badge>
                                        )}
                                    </td>
                                    <td className="py-3 text-right space-x-2 whitespace-nowrap">
                                        <button
                                            type="button"
                                            onClick={() => startEdit(variant)}
                                            className="text-[13px] font-medium text-[#34251F] underline underline-offset-4 cursor-pointer"
                                        >
                                            Ubah
                                        </button>
                                        {variant.archived_at ? (
                                            <button
                                                type="button"
                                                onClick={() => router.post(`/admin/varian/${variant.id}/pulihkan`, {}, { preserveScroll: true })}
                                                className="text-[13px] font-medium text-[#35664B] underline underline-offset-4 cursor-pointer"
                                            >
                                                Pulihkan
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => setArchiveTarget(variant)}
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

            {editingId !== null && (
                <form
                    onSubmit={(e) => submitEdit(e, editingId)}
                    className="rounded-[8px] border border-[#34251F]/30 bg-[#FAF6EF] p-4 space-y-4"
                >
                    <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-[#34251F]">Ubah Varian #{editingId}</h3>
                        <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="text-[13px] text-[#68463A] hover:text-[#34251F] cursor-pointer"
                        >
                            Batal
                        </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                        <Input
                            id="edit_size_code"
                            label="Kode ukuran"
                            required
                            value={editForm.data.size_code}
                            onChange={(e) => editForm.setData('size_code', e.target.value)}
                            error={editForm.errors.size_code}
                        />
                        <Input
                            id="edit_size_label"
                            label="Label ukuran"
                            required
                            value={editForm.data.size_label}
                            onChange={(e) => editForm.setData('size_label', e.target.value)}
                            error={editForm.errors.size_label}
                        />
                        <Input
                            id="edit_sku"
                            label="SKU unik"
                            required
                            value={editForm.data.sku}
                            onChange={(e) => editForm.setData('sku', e.target.value)}
                            error={editForm.errors.sku}
                        />
                        <Input
                            id="edit_price_rp"
                            label="Harga (Rp)"
                            type="number"
                            required
                            value={editForm.data.price_rp}
                            onChange={(e) => editForm.setData('price_rp', e.target.value)}
                            error={editForm.errors.price_rp}
                        />
                        <Input
                            id="edit_diameter_cm"
                            label="Diameter (cm)"
                            type="number"
                            value={editForm.data.diameter_cm}
                            onChange={(e) => editForm.setData('diameter_cm', e.target.value)}
                            error={editForm.errors.diameter_cm}
                        />
                        <Input
                            id="edit_serving_label"
                            label="Estimasi porsi"
                            value={editForm.data.serving_label}
                            onChange={(e) => editForm.setData('serving_label', e.target.value)}
                            error={editForm.errors.serving_label}
                        />
                        {fulfillmentMode === 'ready_stock' && (
                            <Input
                                id="edit_stock_qty"
                                label="Stok"
                                type="number"
                                required
                                value={editForm.data.stock_qty}
                                onChange={(e) => editForm.setData('stock_qty', e.target.value)}
                                error={editForm.errors.stock_qty}
                            />
                        )}
                        <div className="flex items-end pb-2">
                            <label className="inline-flex items-center gap-2 text-[14px] cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={editForm.data.is_active}
                                    onChange={(e) => editForm.setData('is_active', e.target.checked)}
                                    className="h-4 w-4 accent-[#34251F]"
                                />
                                <span>Aktif</span>
                            </label>
                        </div>
                    </div>
                    <Button type="submit" size="sm" loading={editForm.processing}>
                        Simpan Perubahan Varian
                    </Button>
                </form>
            )}

            <form onSubmit={submitCreate} className="border-t border-[#E8DDD1] pt-5 space-y-4">
                <h3 className="text-[16px] font-semibold text-[#34251F]">Tambah Varian Baru</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    <Input
                        id="new_size_code"
                        label="Kode ukuran"
                        required
                        placeholder="Contoh: XS, S, M, L, XL"
                        value={createForm.data.size_code}
                        onChange={(e) => createForm.setData('size_code', e.target.value)}
                        error={createForm.errors.size_code}
                    />
                    <Input
                        id="new_size_label"
                        label="Label ukuran"
                        required
                        placeholder="Contoh: Extra Small"
                        value={createForm.data.size_label}
                        onChange={(e) => createForm.setData('size_label', e.target.value)}
                        error={createForm.errors.size_label}
                    />
                    <Input
                        id="new_sku"
                        label="SKU unik"
                        required
                        placeholder="Contoh: BCC-XS"
                        value={createForm.data.sku}
                        onChange={(e) => createForm.setData('sku', e.target.value)}
                        error={createForm.errors.sku}
                    />
                    <Input
                        id="new_price_rp"
                        label="Harga (Rp integer)"
                        type="number"
                        required
                        placeholder="110000"
                        value={createForm.data.price_rp}
                        onChange={(e) => createForm.setData('price_rp', e.target.value)}
                        error={createForm.errors.price_rp}
                    />
                    <Input
                        id="new_diameter_cm"
                        label="Diameter (cm)"
                        type="number"
                        placeholder="10"
                        value={createForm.data.diameter_cm}
                        onChange={(e) => createForm.setData('diameter_cm', e.target.value)}
                        error={createForm.errors.diameter_cm}
                    />
                    <Input
                        id="new_serving_label"
                        label="Estimasi porsi"
                        placeholder="2–3 porsi"
                        value={createForm.data.serving_label}
                        onChange={(e) => createForm.setData('serving_label', e.target.value)}
                        error={createForm.errors.serving_label}
                    />
                    {fulfillmentMode === 'ready_stock' && (
                        <Input
                            id="new_stock_qty"
                            label="Stok awal"
                            type="number"
                            required
                            value={createForm.data.stock_qty}
                            onChange={(e) => createForm.setData('stock_qty', e.target.value)}
                            error={createForm.errors.stock_qty}
                        />
                    )}
                </div>
                <Button type="submit" variant="secondary" size="sm" loading={createForm.processing}>
                    Tambah Varian Ukuran
                </Button>
            </form>

            <Dialog
                open={archiveTarget !== null}
                onClose={() => setArchiveTarget(null)}
                title="Arsipkan varian?"
            >
                <p className="text-[14px] text-[#68463A]">
                    Varian <strong>{archiveTarget?.size_code}</strong> ({archiveTarget?.sku}) akan disembunyikan dari storefront tanpa menghapus histori pesanan lama.
                </p>
                <div className="mt-5 flex justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setArchiveTarget(null)}>
                        Batal
                    </Button>
                    <Button variant="danger" size="sm" onClick={confirmArchive}>
                        Arsipkan
                    </Button>
                </div>
            </Dialog>
        </section>
    );
}
