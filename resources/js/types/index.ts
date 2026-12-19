export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'customer';
}

export interface DeliveryZone {
    label: string;
    fee_rp: number;
}

export interface StoreConfig {
    name: string;
    payment_mode: string;
    demo_notice: string;
    pickup_address: string;
    operating_hours: string;
    contact_phone: string;
    contact_email: string;
    delivery_zones: Record<string, DeliveryZone>;
}

export interface SharedProps {
    [key: string]: unknown;
    auth: {
        user: AuthUser | null;
    };
    cartCount: number;
    flash: {
        success?: string | null;
        error?: string | null;
        warning?: string | null;
    };
    store: StoreConfig;
    errors: Record<string, string>;
}

export interface CategorySummary {
    id: number;
    name: string;
    slug: string;
    description?: string | null;
    image_path?: string;
}

export interface ProductCardData {
    id: number;
    name: string;
    slug: string;
    category: {
        name: string;
        slug: string;
    };
    primary_image: {
        url: string;
        alt_text: string;
    };
    starting_price_rp: number | null;
    has_available_variant: boolean;
    fulfillment_mode: 'ready_stock' | 'made_to_order';
    variant_count: number;
}

export interface ProductImageData {
    id: number;
    url: string;
    alt_text: string;
    is_primary: boolean;
}

export interface ProductVariantData {
    id: number;
    size_code: string;
    size_label: string;
    sku: string;
    diameter_cm: number | null;
    serving_label: string | null;
    price_rp: number;
    available_qty: number | null;
    is_available: boolean;
}

export interface CartItemData {
    id: number;
    variant_id: number;
    product_id: number | null;
    product_name: string;
    product_slug: string | null;
    category_name: string | null;
    image_url: string;
    size_code: string;
    size_label: string;
    diameter_cm: number | null;
    serving_label: string | null;
    sku: string;
    fulfillment_mode: 'ready_stock' | 'made_to_order';
    lead_time_hours: number;
    personalization: string | null;
    quantity: number;
    unit_price_snapshot_rp: number;
    live_unit_price_rp: number;
    price_changed: boolean;
    line_total_rp: number;
    available_qty: number | null;
    is_available: boolean;
    unavailable_reason: string | null;
}

export interface CartSummary {
    items: CartItemData[];
    subtotal_rp: number;
    total_quantity: number;
    has_unavailable_items: boolean;
    has_price_changes: boolean;
    has_made_to_order: boolean;
    price_confirmation_hash: string;
}

export interface ProductionSlotData {
    id: number;
    slot_label: string;
    remaining_capacity: number;
}

export interface OrderItemSnapshot {
    id: number;
    product_name_snapshot: string;
    size_code_snapshot: string;
    size_label_snapshot: string;
    sku_snapshot: string;
    unit_price_rp: number;
    quantity: number;
    line_total_rp: number;
    personalization: string | null;
}

export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
}
