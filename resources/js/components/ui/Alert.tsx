import type { ReactNode } from 'react';

type AlertTone = 'success' | 'warning' | 'danger' | 'info';

interface AlertProps {
    tone?: AlertTone;
    title?: string;
    children: ReactNode;
    className?: string;
}

const toneStyles: Record<AlertTone, string> = {
    success: 'border-[#35664B]/35 bg-[#35664B]/6 text-[#35664B]',
    warning: 'border-[#805522]/35 bg-[#805522]/6 text-[#805522]',
    danger: 'border-[#A52E37]/35 bg-[#A52E37]/6 text-[#A52E37]',
    info: 'border-[#E8DDD1] bg-[#FFFDFA] text-[#34251F]',
};

export function Alert({ tone = 'info', title, children, className = '' }: AlertProps) {
    return (
        <div
            role={tone === 'danger' ? 'alert' : 'status'}
            className={`rounded-[8px] border px-4 py-3 text-[14px] leading-[1.5] ${toneStyles[tone]} ${className}`}
        >
            {title && <p className="mb-1 font-semibold">{title}</p>}
            <div>{children}</div>
        </div>
    );
}
