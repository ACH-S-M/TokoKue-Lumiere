import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, usePage } from '@inertiajs/react';
import type { SharedProps } from '@/types';
import { Alert } from '@/components/ui/Alert';

interface AdminLayoutProps {
    title: string;
    children: ReactNode;
}

export function AdminLayout({ title, children }: AdminLayoutProps) {
    const { url } = usePage();
    const { auth, flash, store } = usePage<SharedProps>().props;
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const mobileBtnRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!mobileOpen) {
            return;
        }
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setMobileOpen(false);
                mobileBtnRef.current?.focus();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [mobileOpen]);

    const navItems = [
        { href: '/admin', label: 'Ringkasan', short: 'R', exact: true },
        { href: '/admin/produk', label: 'Produk', short: 'P', exact: false },
        { href: '/admin/kategori', label: 'Kategori', short: 'K', exact: false },
        { href: '/admin/pesanan', label: 'Pesanan', short: 'O', exact: false },
    ];

    const isActive = (href: string, exact: boolean) =>
        exact ? url === href : url.startsWith(href);

    const renderNav = (compact: boolean) => (
        <nav aria-label="Menu admin" className="space-y-1">
            <p className={`px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#68463A] ${compact ? 'sr-only' : ''}`}>
                Operasional Toko
            </p>
            {navItems.map((item) => {
                const active = isActive(item.href, item.exact);
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        aria-label={item.label}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => setMobileOpen(false)}
                        className={`flex min-h-[44px] items-center gap-3 rounded-[8px] border px-3 text-[14px] font-medium transition-colors ${
                            active
                                ? 'border-[#34251F] bg-[#34251F] text-[#FAF6EF]'
                                : 'border-transparent text-[#34251F] hover:bg-[#FAF6EF]'
                        } ${compact ? 'justify-center px-2' : ''}`}
                    >
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border border-current/25 text-[12px] font-semibold">
                            {item.short}
                        </span>
                        {!compact && <span>{item.label}</span>}
                    </Link>
                );
            })}
        </nav>
    );

    return (
        <div className="flex min-h-screen bg-[#FAF6EF] text-[#34251F]">
            <aside
                className={`hidden shrink-0 flex-col justify-between border-r border-[#E8DDD1] bg-[#FFFDFA] p-4 transition-all lg:flex ${
                    collapsed ? 'w-[76px]' : 'w-64'
                }`}
            >
                <div className="space-y-6">
                    <div className="flex items-center justify-between gap-2 border-b border-[#E8DDD1] pb-4">
                        {!collapsed && (
                            <Link href="/admin" className="font-display text-[24px] font-semibold tracking-[0.05em] text-[#34251F]">
                                {store.name}
                            </Link>
                        )}
                        <button
                            type="button"
                            onClick={() => setCollapsed((prev) => !prev)}
                            aria-expanded={!collapsed}
                            aria-label={collapsed ? 'Perluas sidebar' : 'Perkecil sidebar'}
                            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[6px] border border-[#E8DDD1] text-[13px] font-medium text-[#68463A] hover:border-[#68463A] hover:text-[#34251F] cursor-pointer"
                        >
                            {collapsed ? '→' : '←'}
                        </button>
                    </div>

                    {renderNav(collapsed)}
                </div>

                <div className="space-y-2 border-t border-[#E8DDD1] pt-4 text-[13px]">
                    {!collapsed && auth.user && (
                        <p className="truncate px-2 text-[#68463A]">{auth.user.email}</p>
                    )}
                    <Link
                        href="/"
                        className={`flex min-h-[40px] items-center rounded-[8px] px-3 font-medium text-[#68463A] hover:bg-[#FAF6EF] hover:text-[#34251F] ${
                            collapsed ? 'justify-center px-2' : ''
                        }`}
                    >
                        {collapsed ? 'Toko' : 'Lihat Storefront'}
                    </Link>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className={`flex min-h-[40px] w-full items-center rounded-[8px] px-3 font-medium text-[#A52E37] hover:bg-[#A52E37]/8 cursor-pointer ${
                            collapsed ? 'justify-center px-2' : ''
                        }`}
                    >
                        {collapsed ? 'Out' : 'Keluar'}
                    </Link>
                </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex h-16 items-center justify-between gap-4 border-b border-[#E8DDD1] bg-[#FFFDFA] px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            ref={mobileBtnRef}
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Buka menu admin"
                            aria-expanded={mobileOpen}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] border border-[#E8DDD1] text-[#34251F] lg:hidden cursor-pointer"
                        >
                            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                                <path d="M3 5H17M3 10H17M3 15H17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                            </svg>
                        </button>
                        <h1 className="font-display text-[26px] font-semibold text-[#34251F]">{title}</h1>
                    </div>
                    <Link href="/" className="text-[14px] font-medium text-[#68463A] hover:text-[#34251F] lg:hidden">
                        Storefront
                    </Link>
                </header>

                {(flash.success || flash.error || flash.warning) && (
                    <div className="px-4 pt-4 sm:px-6 lg:px-8 space-y-2">
                        {flash.success && <Alert tone="success">{flash.success}</Alert>}
                        {flash.warning && <Alert tone="warning">{flash.warning}</Alert>}
                        {flash.error && <Alert tone="danger">{flash.error}</Alert>}
                    </div>
                )}

                <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
            </div>

            {mobileOpen && (
                <div
                    className="fixed inset-0 z-50 flex bg-[#34251F]/40 lg:hidden"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setMobileOpen(false);
                            mobileBtnRef.current?.focus();
                        }
                    }}
                >
                    <div className="flex h-full w-64 flex-col justify-between bg-[#FFFDFA] p-4" role="dialog" aria-modal="true" aria-label="Menu Admin">
                        <div className="space-y-6">
                            <div className="flex items-center justify-between border-b border-[#E8DDD1] pb-4">
                                <span className="font-display text-[22px] font-semibold text-[#34251F]">{store.name}</span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMobileOpen(false);
                                        mobileBtnRef.current?.focus();
                                    }}
                                    className="min-h-[40px] px-2 text-[14px] text-[#68463A] cursor-pointer"
                                >
                                    Tutup
                                </button>
                            </div>
                            {renderNav(false)}
                        </div>
                        <div className="border-t border-[#E8DDD1] pt-3 space-y-1">
                            <Link href="/" className="flex min-h-[40px] items-center px-3 text-[14px] text-[#68463A]">
                                Lihat Storefront
                            </Link>
                            <Link href="/logout" method="post" as="button" className="flex min-h-[40px] w-full items-center px-3 text-left text-[14px] text-[#A52E37] cursor-pointer">
                                Keluar
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
