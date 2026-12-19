import { formatRupiah } from '@/lib/format';

interface PriceDisplayProps {
    amountRp: number | null;
    prefix?: string;
    className?: string;
}

export function PriceDisplay({ amountRp, prefix, className = '' }: PriceDisplayProps) {
    if (amountRp === null) {
        return <span className={`tabular-nums ${className}`}>Tidak tersedia</span>;
    }

    return (
        <span className={`tabular-nums ${className}`}>
            {prefix ? `${prefix} ` : ''}
            {formatRupiah(amountRp)}
        </span>
    );
}
