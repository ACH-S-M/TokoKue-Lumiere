import type { ReactNode } from 'react';

interface EmptyStateProps {
    title: string;
    description: string;
    action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
    return (
        <div className="rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] px-6 py-12 text-center">
            <h2 className="font-display text-[28px] font-medium leading-[1.2] text-[#34251F]">{title}</h2>
            <p className="mx-auto mt-2 max-w-md text-[15px] text-[#68463A]">{description}</p>
            {action && <div className="mt-6 flex justify-center">{action}</div>}
        </div>
    );
}
