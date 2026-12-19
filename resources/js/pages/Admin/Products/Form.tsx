import { Head, Link, router, useForm } from '@inertiajs/react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { VariantEditor, type AdminVariantRow } from '@/components/admin/VariantEditor';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Field';

interface ProductFormProps {
    product: {
        id: number;
        category_id: number;
        name: string;
        slug: string;
        description: string;
        allergen_info: string;
        fulfillment_mode: 'ready_stock' | 'made_to_order';
        lead_time_hours: number;
        is_featured: boolean;
        is_active: boolean;
        images: Array<{
            id: number;
            url: string;
            alt_text: string;
            is_primary: boolean;
        }>;
        variants: AdminVariantRow[];
    } | null;
    categories: Array<{ id: number; name: string }>;
}

export default function Form({ product, categories }: ProductFormProps) {
    const isEditing = product !== null;

    const form = useForm<{
        _method?: string;
        category_id: string;
        name: string;
        slug: string;
        description: string;
        allergen_info: string;
        fulfillment_mode: 'ready_stock' | 'made_to_order';
        lead_time_hours: string;
        is_featured: boolean;
        is_active: boolean;
        primary_image_id: string;
        images: File[];
    }>({
        ...(isEditing ? { _method: 'PATCH' } : {}),
        category_id: product ? String(product.category_id) : String(categories[0]?.id ?? ''),
        name: product?.name ?? '',
        slug: product?.slug ?? '',
        description: product?.description ?? '',
        allergen_info: product?.allergen_info ?? '',
        fulfillment_mode: product?.fulfillment_mode ?? 'ready_stock',
        lead_time_hours: String(product?.lead_time_hours ?? 0),
        is_featured: product?.is_featured ?? false,
        is_active: product?.is_active ?? true,
        primary_image_id: String(product?.images.find((i) => i.is_primary)?.id ?? ''),
        images: [],
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isEditing && product) {
            form.post(`/admin/produk/${product.id}`, {
                forceFormData: true,
                preserveScroll: true,
            });
        } else {
            form.post('/admin/produk', {
                forceFormData: true,
            });
        }
    };

    return (
        <AdminLayout title={isEditing ? `Kelola ${product.name}` : 'Tambah Produk Baru'}>
            <Head title={isEditing ? `Edit ${product.name}` : 'Tambah Produk'} />

            <div className="space-y-8">
                <div>
                    <Link href="/admin/produk" className="text-[14px] font-medium text-[#68463A] hover:text-[#34251F]">
                        ← Kembali ke daftar produk
                    </Link>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6 space-y-5"
                >
                    <h2 className="font-display text-[24px] font-semibold text-[#34251F]">Informasi Produk</h2>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Input
                            id="prod_name"
                            label="Nama kue"
                            required
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            error={form.errors.name}
                        />
                        <Input
                            id="prod_slug"
                            label="Slug URL (opsional)"
                            value={form.data.slug}
                            onChange={(e) => form.setData('slug', e.target.value)}
                            placeholder="otomatis-dari-nama"
                            error={form.errors.slug}
                        />
                        <Select
                            id="prod_category"
                            label="Kategori"
                            required
                            value={form.data.category_id}
                            onChange={(e) => form.setData('category_id', e.target.value)}
                            error={form.errors.category_id}
                        >
                            {categories.map((cat) => (
                                <option key={cat.id} value={String(cat.id)}>
                                    {cat.name}
                                </option>
                            ))}
                        </Select>

                        <div className="grid grid-cols-2 gap-3">
                            <Select
                                id="prod_mode"
                                label="Mode pemenuhan"
                                value={form.data.fulfillment_mode}
                                onChange={(e) =>
                                    form.setData('fulfillment_mode', e.target.value as 'ready_stock' | 'made_to_order')
                                }
                                error={form.errors.fulfillment_mode}
                            >
                                <option value="ready_stock">Ready Stock</option>
                                <option value="made_to_order">Made to Order</option>
                            </Select>
                            <Input
                                id="prod_lead_time"
                                label="Lead time (jam)"
                                type="number"
                                value={form.data.lead_time_hours}
                                onChange={(e) => form.setData('lead_time_hours', e.target.value)}
                                error={form.errors.lead_time_hours}
                            />
                        </div>
                    </div>

                    <Textarea
                        id="prod_desc"
                        label="Deskripsi produk"
                        required
                        value={form.data.description}
                        onChange={(e) => form.setData('description', e.target.value)}
                        error={form.errors.description}
                    />

                    <Textarea
                        id="prod_allergen"
                        label="Informasi alergen"
                        value={form.data.allergen_info}
                        onChange={(e) => form.setData('allergen_info', e.target.value)}
                        placeholder="Contoh: Mengandung susu, telur, gluten, kacang."
                        error={form.errors.allergen_info}
                    />

                    <div className="flex flex-wrap gap-6">
                        <label className="inline-flex items-center gap-2 text-[14px] cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.data.is_active}
                                onChange={(e) => form.setData('is_active', e.target.checked)}
                                className="h-4 w-4 accent-[#34251F]"
                            />
                            <span>Aktif di storefront</span>
                        </label>
                        <label className="inline-flex items-center gap-2 text-[14px] cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.data.is_featured}
                                onChange={(e) => form.setData('is_featured', e.target.checked)}
                                className="h-4 w-4 accent-[#34251F]"
                            />
                            <span>Tampilkan sebagai Produk Pilihan di beranda</span>
                        </label>
                    </div>

                    <div className="space-y-3 border-t border-[#E8DDD1] pt-4">
                        <label htmlFor="prod_images" className="block text-[14px] font-medium text-[#34251F]">
                            Unggah foto produk (JPG/PNG/WebP, maks 4MB per file)
                        </label>
                        <input
                            id="prod_images"
                            type="file"
                            multiple
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => form.setData('images', Array.from(e.target.files ?? []))}
                            className="block text-[14px] text-[#68463A]"
                        />

                        {isEditing && product.images.length > 0 && (
                            <div className="grid grid-cols-2 gap-4 pt-2 sm:grid-cols-4">
                                {product.images.map((img) => (
                                    <div key={img.id} className="rounded-[8px] border border-[#E8DDD1] bg-[#FAF6EF] p-2 space-y-2">
                                        <img
                                            src={img.url}
                                            alt={img.alt_text}
                                            width={240}
                                            height={300}
                                            className="aspect-[4/5] w-full rounded-[6px] object-cover"
                                        />
                                        <div className="flex items-center justify-between text-[12px]">
                                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="primary_image_id"
                                                    checked={form.data.primary_image_id === String(img.id)}
                                                    onChange={() => form.setData('primary_image_id', String(img.id))}
                                                    className="accent-[#34251F]"
                                                />
                                                <span>Utama</span>
                                            </label>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    router.delete(`/admin/produk/${product.id}/gambar/${img.id}`, {
                                                        preserveScroll: true,
                                                    })
                                                }
                                                className="text-[#A52E37] hover:underline cursor-pointer"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="pt-2">
                        <Button type="submit" size="md" loading={form.processing}>
                            {isEditing ? 'Simpan Perubahan Produk' : 'Buat Produk & Lanjut Tambah Varian'}
                        </Button>
                    </div>
                </form>

                {isEditing && (
                    <VariantEditor
                        productId={product.id}
                        fulfillmentMode={product.fulfillment_mode}
                        variants={product.variants}
                    />
                )}
            </div>
        </AdminLayout>
    );
}
