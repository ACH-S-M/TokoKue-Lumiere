import { useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import type { SharedProps } from '@/types';

export function StoreHeader() {
    const { auth, cartCount, store } = usePage<SharedProps>().props;
    const [mobileOpen, setMobileOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const menuTriggerRef = useRef<HTMLButtonElement>(null);
    const drawerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!mobileOpen) {
            return;
        }
        drawerRef.current?.focus();
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setMobileOpen(false);
                menuTriggerRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [mobileOpen]);

    useEffect(() => {
        if (searchOpen) {
            searchInputRef.current?.focus();
        }
    }, [searchOpen]);

    const submitSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setSearchOpen(false);
        setMobileOpen(false);
        router.get('/katalog', searchQuery.trim() ? { search: searchQuery.trim() } : {});
    };

    const navLinks = [
        { href: '/katalog', label: 'Katalog' },
        { href: '/tentang', label: 'Tentang' },
        { href: '/kontak', label: 'Kontak' },
    ];

    return (
        <header className="sticky top-0 z-40 border-b border-[#E8DDD1] bg-[#FAF6EF]">
            <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-8 lg:h-[76px] lg:px-16">
                <div className="flex items-center gap-3 lg:hidden">
                    <button
                        ref={menuTriggerRef}
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        aria-label="Buka menu navigasi"
                        aria-expanded={mobileOpen}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] text-[#34251F] hover:bg-[#E8DDD1]/50 cursor-pointer"
                    >
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                            <path d="M3 5H17M3 10H17M3 15H17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                    </button>
                </div>

                <div className="flex items-center gap-10">
                    <Link
                        href="/"
                        className="font-display text-[26px] font-semibold tracking-[0.06em] text-[#34251F] lg:text-[28px]"
                    >
                        {store.name}
                    </Link>

                    <nav aria-label="Navigasi utama" className="hidden items-center gap-8 lg:flex">
                        {navLinks.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="text-[15px] font-medium text-[#68463A] transition-colors duration-150 hover:text-[#34251F]"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                </div>

                <div className="flex items-center gap-2 sm:gap-4">
                    <button
                        type="button"
                        onClick={() => setSearchOpen((prev) => !prev)}
                        aria-label="Cari kue"
                        aria-expanded={searchOpen}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] text-[#34251F] hover:bg-[#E8DDD1]/50 cursor-pointer"
                    >
                        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                            <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5" />
                            <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                    </button>

                    {auth.user ? (
                        <div className="hidden items-center gap-3 sm:flex">
                            {auth.user.role === 'admin' && (
                                <Link
                                    href="/admin"
                                    className="rounded-[6px] border border-[#E8DDD1] bg-[#FFFDFA] px-3 py-1.5 text-[13px] font-medium text-[#34251F] hover:border-[#68463A]"
                                >
                                    Admin
                                </Link>
                            )}
                            <Link
                                href="/akun/pesanan"
                                className="text-[14px] font-medium text-[#68463A] hover:text-[#34251F]"
                            >
                                Pesanan Saya
                            </Link>
                        </div>
                    ) : (
                        <Link
                            href="/login"
                            className="hidden text-[14px] font-medium text-[#68463A] hover:text-[#34251F] sm:inline-block"
                        >
                            Masuk
                        </Link>
                    )}

                    <Link
                        href="/keranjang"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] border border-[#E8DDD1] bg-[#FFFDFA] px-3.5 py-2 text-[14px] font-medium text-[#34251F] transition-colors duration-150 hover:border-[#34251F]"
                    >
                        <span>Keranjang</span>
                        <span className="inline-flex min-w-[22px] items-center justify-center rounded-[4px] bg-[#34251F] px-1.5 py-0.5 text-[12px] font-semibold tabular-nums text-[#FAF6EF]">
                            {cartCount}
                        </span>
                    </Link>
                </div>
            </div>

            {searchOpen && (
                <div className="border-t border-[#E8DDD1] bg-[#FFFDFA]">
                    <form
                        onSubmit={submitSearch}
                        className="mx-auto flex max-w-[1280px] items-center gap-3 px-4 py-3 sm:px-8 lg:px-16"
                    >
                        <label htmlFor="header-search" className="sr-only">
                            Cari kue di katalog
                        </label>
                        <input
                            ref={searchInputRef}
                            id="header-search"
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari Belgian chocolate, cheesecake, shortcake..."
                            className="min-h-[44px] flex-1 rounded-[8px] border border-[#E8DDD1] bg-[#FAF6EF] px-4 text-[15px] text-[#34251F] placeholder:text-[#68463A]/60"
                        />
                        <button
                            type="submit"
                            className="min-h-[44px] rounded-[8px] bg-[#34251F] px-5 text-[14px] font-medium text-[#FAF6EF] hover:bg-[#49342C] cursor-pointer"
                        >
                            Cari
                        </button>
                    </form>
                </div>
            )}

            {mobileOpen && (
                <div
                    className="fixed inset-0 z-50 flex bg-[#34251F]/40 lg:hidden"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setMobileOpen(false);
                            menuTriggerRef.current?.focus();
                        }
                    }}
                >
                    <div
                        ref={drawerRef}
                        tabIndex={-1}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Menu navigasi"
                        className="flex h-full w-72 flex-col justify-between bg-[#FFFDFA] p-6 outline-none"
                    >
                        <div>
                            <div className="flex items-center justify-between border-b border-[#E8DDD1] pb-4">
                                <span className="font-display text-[24px] font-semibold tracking-[0.06em] text-[#34251F]">
                                    {store.name}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMobileOpen(false);
                                        menuTriggerRef.current?.focus();
                                    }}
                                    aria-label="Tutup menu"
                                    className="min-h-[44px] min-w-[44px] rounded-[8px] text-[14px] font-medium text-[#68463A] hover:bg-[#FAF6EF] cursor-pointer"
                                >
                                    Tutup
                                </button>
                            </div>

                            <nav className="mt-6 flex flex-col gap-2">
                                {navLinks.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className="flex min-h-[44px] items-center rounded-[8px] px-3 text-[16px] font-medium text-[#34251F] hover:bg-[#FAF6EF]"
                                    >
                                        {item.label}
                                    </Link>
                                ))}
                                <Link
                                    href="/keranjang"
                                    onClick={() => setMobileOpen(false)}
                                    className="flex min-h-[44px] items-center justify-between rounded-[8px] px-3 text-[16px] font-medium text-[#34251F] hover:bg-[#FAF6EF]"
                                >
                                    <span>Keranjang</span>
                                    <span className="text-[14px] text-[#68463A]">{cartCount}</span>
                                </Link>
                            </nav>
                        </div>

                        <div className="border-t border-[#E8DDD1] pt-4 space-y-2">
                            {auth.user ? (
                                <>
                                    <p className="text-[13px] text-[#68463A]">{auth.user.email}</p>
                                    {auth.user.role === 'admin' && (
                                        <Link
                                            href="/admin"
                                            onClick={() => setMobileOpen(false)}
                                            className="flex min-h-[44px] items-center rounded-[8px] px-3 text-[15px] font-medium text-[#34251F] hover:bg-[#FAF6EF]"
                                        >
                                            Panel Admin
                                        </Link>
                                    )}
                                    <Link
                                        href="/akun/pesanan"
                                        onClick={() => setMobileOpen(false)}
                                        className="flex min-h-[44px] items-center rounded-[8px] px-3 text-[15px] font-medium text-[#34251F] hover:bg-[#FAF6EF]"
                                    >
                                        Pesanan Saya
                                    </Link>
                                    <Link
                                        href="/logout"
                                        method="post"
                                        as="button"
                                        className="flex min-h-[44px] w-full items-center rounded-[8px] px-3 text-left text-[15px] font-medium text-[#A52E37] hover:bg-[#FAF6EF] cursor-pointer"
                                    >
                                        Keluar
                                    </Link>
                                </>
                            ) : (
                                <Link
                                    href="/login"
                                    onClick={() => setMobileOpen(false)}
                                    className="flex min-h-[44px] items-center rounded-[8px] px-3 text-[15px] font-medium text-[#34251F] hover:bg-[#FAF6EF]"
                                >
                                    Masuk / Daftar
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}
