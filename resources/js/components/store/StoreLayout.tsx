import type { ReactNode } from 'react';
import { usePage } from '@inertiajs/react';
import type { SharedProps } from '@/types';
import { Alert } from '@/components/ui/Alert';
import { StoreFooter } from './StoreFooter';
import { StoreHeader } from './StoreHeader';

interface StoreLayoutProps {
    children: ReactNode;
    bottomPadding?: boolean;
}

export function StoreLayout({ children, bottomPadding = false }: StoreLayoutProps) {
    const { flash } = usePage<SharedProps>().props;

    return (
        <div className="flex min-h-screen flex-col bg-[#FAF6EF] text-[#34251F]">
            <StoreHeader />

            {(flash.success || flash.error || flash.warning) && (
                <div className="mx-auto w-full max-w-[1280px] px-4 pt-4 sm:px-8 lg:px-16 space-y-2">
                    {flash.success && <Alert tone="success">{flash.success}</Alert>}
                    {flash.warning && <Alert tone="warning">{flash.warning}</Alert>}
                    {flash.error && <Alert tone="danger">{flash.error}</Alert>}
                </div>
            )}

            <main className={`flex-1 ${bottomPadding ? 'pb-28 lg:pb-0' : ''}`}>{children}</main>

            <StoreFooter />
        </div>
    );
}
