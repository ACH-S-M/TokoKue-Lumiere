import { Head, Link, useForm } from '@inertiajs/react';
import { StoreLayout } from '@/components/store/StoreLayout';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/register');
    };

    return (
        <StoreLayout>
            <Head title="Daftar Akun" />

            <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
                <div className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6 sm:p-8">
                    <h1 className="font-display text-[34px] font-medium text-[#34251F]">Daftar Akun</h1>
                    <p className="mt-1 text-[14px] text-[#68463A]">
                        Simpan riwayat pemesanan kue Anda dengan lebih praktis.
                    </p>

                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <Input
                            id="name"
                            label="Nama lengkap"
                            required
                            autoComplete="name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Nama lengkap Anda"
                            error={errors.name}
                        />

                        <Input
                            id="email"
                            label="Email"
                            type="email"
                            required
                            autoComplete="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="email@contoh.com"
                            error={errors.email}
                        />

                        <Input
                            id="password"
                            label="Kata sandi"
                            type="password"
                            required
                            autoComplete="new-password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Minimal 8 karakter"
                            error={errors.password}
                        />

                        <Input
                            id="password_confirmation"
                            label="Konfirmasi kata sandi"
                            type="password"
                            required
                            autoComplete="new-password"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            placeholder="Ulangi kata sandi"
                        />

                        <Button type="submit" size="lg" loading={processing} className="w-full">
                            Buat Akun
                        </Button>
                    </form>

                    <p className="mt-6 text-center text-[14px] text-[#68463A]">
                        Sudah punya akun?{' '}
                        <Link href="/login" className="font-medium text-[#34251F] underline underline-offset-4">
                            Masuk
                        </Link>
                    </p>
                </div>
            </div>
        </StoreLayout>
    );
}
