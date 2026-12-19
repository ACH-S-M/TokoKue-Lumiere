import { orderStatusTone, paymentStatusTone } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';

interface PaymentStatusBadgeProps {
    paymentStatus: string;
    paymentLabel: string;
    orderStatus: string;
    orderLabel: string;
}

export function PaymentStatusBadge({
    paymentStatus,
    paymentLabel,
    orderStatus,
    orderLabel,
}: PaymentStatusBadgeProps) {
    return (
        <div className="flex flex-wrap items-center gap-2">
            <Badge tone={paymentStatusTone(paymentStatus)}>Pembayaran: {paymentLabel}</Badge>
            <Badge tone={orderStatusTone(orderStatus)}>Pesanan: {orderLabel}</Badge>
        </div>
    );
}
