import type { ReactNode } from 'react';
import type { BadgeTone } from '@/lib/format';

interface BadgeProps {
    tone?: BadgeTone;
    children: ReactNode;
    className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
    neutral: 'border-[#E8DDD1] bg-[#FAF6EF] text-[#68463A]',
    success: 'border-[#35664B]/30 bg-[#35664B]/8 text-[#35664B]',
    warning: 'border-[#805522]/30 bg-[#805522]/8 text-[#805522]',
    danger: 'border-[#A52E37]/30 bg-[#A52E37]/8 text-[#A52E37]',
    accent: 'border-[#68463A]/30 bg-[#68463A]/8 text-[#34251F]',
};

export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
    return (
        <span
            className={`inline-flex items-center rounded-[6px] border px-2.5 py-0.5 text-[13px] font-medium leading-[1.4] ${toneClasses[tone]} ${className}`}
        >
            {children}
        </span>
    );
}
