<?php

return [
    'store_name' => env('LUMIERE_STORE_NAME', 'LUMIÈRE'),
    'payment_mode' => env('LUMIERE_PAYMENT_MODE', 'demo_sandbox'),
    'payment_webhook_secret' => env('LUMIERE_WEBHOOK_SECRET', 'lumiere-local-dev-webhook-secret'),
    'payment_ttl_minutes' => (int) env('LUMIERE_PAYMENT_TTL_MINUTES', 30),

    // Demo store details: replace with verified store info before production launch.
    'demo_notice' => 'Demo Patisserie — Pembayaran menggunakan mode sandbox lokal.',
    'pickup_address' => 'Jl. Kemang Raya No. 48, Jakarta Selatan (Alamat Demo)',
    'operating_hours' => 'Selasa – Minggu, 09.00 – 20.00 WIB',
    'contact_phone' => '+62 21 0000 4812 (Demo)',
    'contact_email' => 'atelier@lumiere.demo',

    'delivery_zones' => [
        'jakarta_pusat_selatan' => [
            'label' => 'Jakarta Pusat & Selatan',
            'fee_rp' => 25000,
        ],
        'jakarta_barat_timur_utara' => [
            'label' => 'Jakarta Barat, Timur & Utara',
            'fee_rp' => 35000,
        ],
        'bodetabek' => [
            'label' => 'Bogor, Depok, Tangerang & Bekasi',
            'fee_rp' => 50000,
        ],
    ],
];
