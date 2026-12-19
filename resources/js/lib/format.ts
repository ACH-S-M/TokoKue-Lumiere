const rupiahFormatter = new Intl.NumberFormat('id-ID', {
    style: 'decimal',
    maximumFractionDigits: 0,
});

export function formatRupiah(amount: number | null | undefined): string {
    if (amount === null || amount === undefined || Number.isNaN(amount)) {
        return 'Rp0';
    }

    return `Rp${rupiahFormatter.format(amount)}`;
}

export function formatDateTime(iso: string | null | undefined): string {
    if (!iso) {
        return '-';
    }

    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return iso;
    }

    return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(date);
}

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'accent';

export function paymentStatusTone(status: string): BadgeTone {
    switch (status) {
        case 'paid':
            return 'success';
        case 'pending':
            return 'warning';
        case 'failed':
        case 'expired':
            return 'danger';
        default:
            return 'neutral';
    }
}

export function orderStatusTone(status: string): BadgeTone {
    switch (status) {
        case 'completed':
        case 'confirmed':
            return 'success';
        case 'awaiting_payment':
        case 'preparing':
        case 'ready_for_pickup':
        case 'out_for_delivery':
            return 'accent';
        case 'needs_reconciliation':
            return 'warning';
        case 'cancelled':
            return 'danger';
        default:
            return 'neutral';
    }
}
