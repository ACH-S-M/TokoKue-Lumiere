import { Head, Link, useForm } from '@inertiajs/react';
import { StoreLayout } from '@/components/store/StoreLayout';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <StoreLayout>
            <Head title="Masuk" />

            <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
                <div className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6 sm:p-8">
                    <h1 className="font-display text-[34px] font-medium text-[#34251F]">Masuk</h1>
                    <p className="mt-1 text-[14px] text-[#68463A]">
                        Akses riwayat pesanan Anda atau masuk sebagai admin atelier.
                    </p>

                    <form onSubmit={submit} className="mt-6 space-y-4">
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
                            autoComplete="current-password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Masukkan kata sandi"
                            error={errors.password}
                        />

                        <label className="inline-flex items-center gap-2 text-[14px] text-[#68463A] cursor-pointer">
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="h-4 w-4 accent-[#34251F]"
                            />
                            <span>Ingat saya</span>
                        </label>

                        <Button type="submit" size="lg" loading={processing} className="w-full">
                            Masuk
                        </Button>
                    </form>

                    <p className="mt-6 text-center text-[14px] text-[#68463A]">
                        Belum memiliki akun?{' '}
                        <Link href="/register" className="font-medium text-[#34251F] underline underline-offset-4">
                            Daftar sekarang
                        </Link>
                    </p>
                </div>
            </div>
        </StoreLayout>
    );
}
