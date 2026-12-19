import { useEffect, useRef, type ReactNode } from 'react';

interface DialogProps {
    open: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
}

export function Dialog({ open, onClose, title, children }: DialogProps) {
    const panelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) {
            return;
        }

        const prevFocused = document.activeElement as HTMLElement | null;
        panelRef.current?.focus();

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            prevFocused?.focus();
        };
    }, [open, onClose]);

    if (!open) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#34251F]/40 px-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                ref={panelRef}
                tabIndex={-1}
                className="w-full max-w-md rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] p-6 shadow-[var(--shadow-overlay)] outline-none"
            >
                <div className="flex items-start justify-between gap-4">
                    <h2 id="dialog-title" className="font-display text-[24px] font-semibold text-[#34251F]">
                        {title}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup dialog"
                        className="min-h-[36px] rounded-[6px] px-2.5 text-[13px] font-medium text-[#68463A] hover:bg-[#FAF6EF] hover:text-[#34251F] cursor-pointer"
                    >
                        Tutup
                    </button>
                </div>
                <div className="mt-4">{children}</div>
            </div>
        </div>
    );
}
