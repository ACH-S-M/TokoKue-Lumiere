import { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { Badge } from '@/components/ui/Badge';

interface CategoryRow {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    is_active: boolean;
    sort_order: number;
    products_count: number;
}

interface CategoriesProps {
    categories: CategoryRow[];
}

export default function Categories({ categories }: CategoriesProps) {
    const [editingId, setEditingId] = useState<number | null>(null);

    const createForm = useForm({
        name: '',
        slug: '',
        description: '',
        is_active: true,
        sort_order: String(categories.length + 1),
    });

    const editForm = useForm({
        name: '',
        slug: '',
        description: '',
        is_active: true,
        sort_order: '0',
    });

    const submitCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post('/admin/kategori', {
            preserveScroll: true,
            onSuccess: () => createForm.reset(),
        });
    };

    const startEdit = (cat: CategoryRow) => {
        setEditingId(cat.id);
        editForm.setData({
            name: cat.name,
            slug: cat.slug,
            description: cat.description ?? '',
            is_active: cat.is_active,
            sort_order: String(cat.sort_order),
        });
    };

    const submitEdit = (e: React.FormEvent, id: number) => {
        e.preventDefault();
        editForm.patch(`/admin/kategori/${id}`, {
            preserveScroll: true,
            onSuccess: () => setEditingId(null),
        });
    };

    return (
        <AdminLayout title="Kategori">
            <Head title="Admin Kategori" />

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7 space-y-4">
                    <div className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-5 overflow-x-auto">
                        <table className="w-full text-left text-[14px]">
                            <thead>
                                <tr className="border-b border-[#E8DDD1] text-[12px] text-[#68463A]">
                                    <th className="py-2 pr-3 font-medium">Nama</th>
                                    <th className="py-2 pr-3 font-medium">Slug</th>
                                    <th className="py-2 pr-3 font-medium">Produk</th>
                                    <th className="py-2 pr-3 font-medium">Status</th>
                                    <th className="py-2 text-right font-medium">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E8DDD1]">
                                {categories.map((cat) => (
                                    <tr key={cat.id}>
                                        <td className="py-3 pr-3 font-medium text-[#34251F]">{cat.name}</td>
                                        <td className="py-3 pr-3 font-mono text-[13px] text-[#68463A]">{cat.slug}</td>
                                        <td className="py-3 pr-3 tabular-nums">{cat.products_count}</td>
                                        <td className="py-3 pr-3">
                                            <Badge tone={cat.is_active ? 'success' : 'neutral'}>
                                                {cat.is_active ? 'Aktif' : 'Nonaktif'}
                                            </Badge>
                                        </td>
                                        <td className="py-3 text-right space-x-2 whitespace-nowrap">
                                            <button
                                                type="button"
                                                onClick={() => startEdit(cat)}
                                                className="text-[13px] font-medium text-[#34251F] underline underline-offset-4 cursor-pointer"
                                            >
                                                Ubah
                                            </button>
                                            {cat.products_count === 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() => router.delete(`/admin/kategori/${cat.id}`, { preserveScroll: true })}
                                                    className="text-[13px] font-medium text-[#A52E37] underline underline-offset-4 cursor-pointer"
                                                >
                                                    Hapus
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {editingId !== null && (
                        <form
                            onSubmit={(e) => submitEdit(e, editingId)}
                            className="rounded-[10px] border border-[#34251F]/30 bg-[#FFFDFA] p-5 space-y-4"
                        >
                            <div className="flex items-center justify-between">
                                <h2 className="font-display text-[22px] font-semibold">Ubah Kategori</h2>
                                <button
                                    type="button"
                                    onClick={() => setEditingId(null)}
                                    className="text-[13px] text-[#68463A] cursor-pointer"
                                >
                                    Batal
                                </button>
                            </div>
                            <Input
                                id="edit_cat_name"
                                label="Nama kategori"
                                required
                                value={editForm.data.name}
                                onChange={(e) => editForm.setData('name', e.target.value)}
                                error={editForm.errors.name}
                            />
                            <Input
                                id="edit_cat_slug"
                                label="Slug"
                                required
                                value={editForm.data.slug}
                                onChange={(e) => editForm.setData('slug', e.target.value)}
                                error={editForm.errors.slug}
                            />
                            <Textarea
                                id="edit_cat_desc"
                                label="Deskripsi"
                                value={editForm.data.description}
                                onChange={(e) => editForm.setData('description', e.target.value)}
                            />
                            <label className="inline-flex items-center gap-2 text-[14px] cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={editForm.data.is_active}
                                    onChange={(e) => editForm.setData('is_active', e.target.checked)}
                                    className="h-4 w-4 accent-[#34251F]"
                                />
                                <span>Kategori aktif di katalog</span>
                            </label>
                            <div>
                                <Button type="submit" size="sm" loading={editForm.processing}>
                                    Simpan Kategori
                                </Button>
                            </div>
                        </form>
                    )}
                </div>

                <div className="lg:col-span-5">
                    <form
                        onSubmit={submitCreate}
                        className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6 space-y-4"
                    >
                        <h2 className="font-display text-[22px] font-semibold text-[#34251F]">Tambah Kategori</h2>
                        <Input
                            id="new_cat_name"
                            label="Nama kategori"
                            required
                            value={createForm.data.name}
                            onChange={(e) => createForm.setData('name', e.target.value)}
                            placeholder="Contoh: Tart & Pastry"
                            error={createForm.errors.name}
                        />
                        <Input
                            id="new_cat_slug"
                            label="Slug (opsional)"
                            value={createForm.data.slug}
                            onChange={(e) => createForm.setData('slug', e.target.value)}
                            placeholder="otomatis-dari-nama"
                            error={createForm.errors.slug}
                        />
                        <Textarea
                            id="new_cat_desc"
                            label="Deskripsi"
                            value={createForm.data.description}
                            onChange={(e) => createForm.setData('description', e.target.value)}
                            error={createForm.errors.description}
                        />
                        <Button type="submit" size="md" loading={createForm.processing}>
                            Tambah Kategori
                        </Button>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
