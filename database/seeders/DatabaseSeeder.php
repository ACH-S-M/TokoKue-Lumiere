<?php

namespace Database\Seeders;

use App\Enums\FulfillmentMode;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductionSlot;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@lumiere.demo'],
            [
                'name' => 'Admin Lumière',
                'password' => Hash::make('password'),
                'role' => 'admin',
            ],
        );

        User::updateOrCreate(
            ['email' => 'pelanggan@lumiere.demo'],
            [
                'name' => 'Nadia Kusuma',
                'password' => Hash::make('password'),
                'role' => 'customer',
            ],
        );

        $categories = [
            [
                'name' => 'Chocolate',
                'slug' => 'chocolate',
                'description' => 'Koleksi kue cokelat gelap Belgia dengan ganache lembut dan tekstur sponge yang kaya.',
                'image_path' => '/images/demo/belgian-chocolate-main.png',
                'sort_order' => 1,
            ],
            [
                'name' => 'Fruit & Cream',
                'slug' => 'fruit-cream',
                'description' => 'Perpaduan buah segar pilihan dan krim Chantilly ringan untuk perayaan hangat.',
                'image_path' => '/images/demo/strawberry-shortcake-main.png',
                'sort_order' => 2,
            ],
            [
                'name' => 'Cheesecake',
                'slug' => 'cheesecake',
                'description' => 'Cheesecake panggang karamelisasi dengan bagian tengah lembut dan aroma vanila murni.',
                'image_path' => '/images/demo/basque-cheesecake-main.png',
                'sort_order' => 3,
            ],
            [
                'name' => 'Signature',
                'slug' => 'signature',
                'description' => 'Kreasi khas dapur Lumière dengan bahan kurasi musiman dan teknik patisserie modern.',
                'image_path' => '/images/demo/red-velvet-main.png',
                'sort_order' => 4,
            ],
        ];

        $categoryMap = [];
        foreach ($categories as $cat) {
            $categoryMap[$cat['slug']] = Category::updateOrCreate(
                ['slug' => $cat['slug']],
                [
                    'name' => $cat['name'],
                    'description' => $cat['description'],
                    'image_path' => $cat['image_path'],
                    'is_active' => true,
                    'sort_order' => $cat['sort_order'],
                ],
            );
        }

        $products = [
            [
                'category' => 'chocolate',
                'name' => 'Belgian Chocolate Cake',
                'slug' => 'belgian-chocolate-cake',
                'description' => 'Sponge cokelat kakao gelap berlapis ganache cokelat Belgia 70% yang seimbang antara pahit elegan dan rasa manis lembut.',
                'allergen_info' => 'Mengandung susu, telur, gluten (gandum), dan lesitin kedelai. Diproduksi di dapur yang juga mengolah kacang pohon.',
                'fulfillment_mode' => FulfillmentMode::ReadyStock,
                'lead_time_hours' => 0,
                'is_featured' => true,
                'images' => [
                    ['path' => '/images/demo/belgian-chocolate-main.png', 'alt' => 'Belgian Chocolate Cake utuh di atas cake stand keramik', 'primary' => true],
                    ['path' => '/images/demo/belgian-chocolate-slice.png', 'alt' => 'Potongan Belgian Chocolate Cake menampilkan lapisan sponge dan ganache', 'primary' => false],
                ],
                'variants' => [
                    ['size_code' => 'M', 'size_label' => 'Medium', 'sku' => 'BCC-M', 'diameter_cm' => 14, 'serving_label' => '4–6 porsi', 'price_rp' => 150000, 'stock_qty' => 12],
                    ['size_code' => 'L', 'size_label' => 'Large', 'sku' => 'BCC-L', 'diameter_cm' => 18, 'serving_label' => '8–10 porsi', 'price_rp' => 230000, 'stock_qty' => 8],
                    ['size_code' => 'XL', 'size_label' => 'Extra Large', 'sku' => 'BCC-XL', 'diameter_cm' => 22, 'serving_label' => '12–16 porsi', 'price_rp' => 320000, 'stock_qty' => 3],
                ],
            ],
            [
                'category' => 'fruit-cream',
                'name' => 'Strawberry Chantilly Shortcake',
                'slug' => 'strawberry-chantilly-shortcake',
                'description' => 'Sponge vanila ringan ala Jepang dengan krim Chantilly segar dan potongan stroberi manis di setiap lapisan.',
                'allergen_info' => 'Mengandung susu, telur, dan gluten (gandum).',
                'fulfillment_mode' => FulfillmentMode::ReadyStock,
                'lead_time_hours' => 0,
                'is_featured' => true,
                'images' => [
                    ['path' => '/images/demo/strawberry-shortcake-main.png', 'alt' => 'Strawberry Chantilly Shortcake dengan stroberi segar', 'primary' => true],
                    ['path' => '/images/demo/strawberry-shortcake-slice.png', 'alt' => 'Irisan Strawberry Chantilly Shortcake memperlihatkan lapisan buah dan krim', 'primary' => false],
                ],
                'variants' => [
                    ['size_code' => 'M', 'size_label' => 'Medium', 'sku' => 'SCS-M', 'diameter_cm' => 14, 'serving_label' => '4–6 porsi', 'price_rp' => 165000, 'stock_qty' => 6],
                    ['size_code' => 'L', 'size_label' => 'Large', 'sku' => 'SCS-L', 'diameter_cm' => 18, 'serving_label' => '8–10 porsi', 'price_rp' => 245000, 'stock_qty' => 4],
                    ['size_code' => 'XL', 'size_label' => 'Extra Large', 'sku' => 'SCS-XL', 'diameter_cm' => 22, 'serving_label' => '12–16 porsi', 'price_rp' => 340000, 'stock_qty' => 0],
                ],
            ],
            [
                'category' => 'cheesecake',
                'name' => 'Basque Burnt Cheesecake',
                'slug' => 'basque-burnt-cheesecake',
                'description' => 'Cheesecake panggang suhu tinggi dengan permukaan terkaramelisasi dan tekstur custard lembut di bagian tengah.',
                'allergen_info' => 'Mengandung susu (cream cheese & heavy cream) dan telur. Bebas tepung terigu.',
                'fulfillment_mode' => FulfillmentMode::ReadyStock,
                'lead_time_hours' => 0,
                'is_featured' => true,
                'images' => [
                    ['path' => '/images/demo/basque-cheesecake-main.png', 'alt' => 'Basque Burnt Cheesecake utuh di atas kertas perkamen', 'primary' => true],
                    ['path' => '/images/demo/basque-cheesecake-slice.png', 'alt' => 'Potongan Basque Burnt Cheesecake dengan bagian tengah lembut', 'primary' => false],
                ],
                'variants' => [
                    ['size_code' => 'S', 'size_label' => 'Small', 'sku' => 'BBC-S', 'diameter_cm' => 12, 'serving_label' => '2–4 porsi', 'price_rp' => 135000, 'stock_qty' => 10],
                    ['size_code' => 'M', 'size_label' => 'Medium', 'sku' => 'BBC-M', 'diameter_cm' => 16, 'serving_label' => '6–8 porsi', 'price_rp' => 195000, 'stock_qty' => 7],
                    ['size_code' => 'L', 'size_label' => 'Large', 'sku' => 'BBC-L', 'diameter_cm' => 20, 'serving_label' => '10–12 porsi', 'price_rp' => 275000, 'stock_qty' => 4],
                ],
            ],
            [
                'category' => 'signature',
                'name' => 'Classic Red Velvet Cake',
                'slug' => 'classic-red-velvet-cake',
                'description' => 'Sponge red velvet beraroma kakao halus dan buttermilk, dilapisi krim keju mascarpone yang tidak terlalu manis.',
                'allergen_info' => 'Mengandung susu, telur, dan gluten (gandum).',
                'fulfillment_mode' => FulfillmentMode::ReadyStock,
                'lead_time_hours' => 0,
                'is_featured' => true,
                'images' => [
                    ['path' => '/images/demo/red-velvet-main.png', 'alt' => 'Classic Red Velvet Cake dengan frosting cream cheese', 'primary' => true],
                ],
                'variants' => [
                    ['size_code' => 'M', 'size_label' => 'Medium', 'sku' => 'RVC-M', 'diameter_cm' => 14, 'serving_label' => '4–6 porsi', 'price_rp' => 160000, 'stock_qty' => 5],
                    ['size_code' => 'L', 'size_label' => 'Large', 'sku' => 'RVC-L', 'diameter_cm' => 18, 'serving_label' => '8–10 porsi', 'price_rp' => 240000, 'stock_qty' => 3],
                ],
            ],
            [
                'category' => 'fruit-cream',
                'name' => 'Pistachio Raspberry Entremet',
                'slug' => 'pistachio-raspberry-entremet',
                'description' => 'Kue lapis krim pistachio panggang dengan selai rasberi segar yang memberikan keseimbangan gurih dan asam segar.',
                'allergen_info' => 'Mengandung kacang pistachio, susu, telur, dan gluten (gandum).',
                'fulfillment_mode' => FulfillmentMode::ReadyStock,
                'lead_time_hours' => 0,
                'is_featured' => false,
                'images' => [
                    ['path' => '/images/demo/pistachio-raspberry-main.png', 'alt' => 'Pistachio Raspberry Entremet dengan taburan pistachio dan rasberi', 'primary' => true],
                ],
                'variants' => [
                    ['size_code' => 'M', 'size_label' => 'Medium', 'sku' => 'PRE-M', 'diameter_cm' => 14, 'serving_label' => '4–6 porsi', 'price_rp' => 185000, 'stock_qty' => 4],
                    ['size_code' => 'L', 'size_label' => 'Large', 'sku' => 'PRE-L', 'diameter_cm' => 18, 'serving_label' => '8–10 porsi', 'price_rp' => 270000, 'stock_qty' => 2],
                ],
            ],
            [
                'category' => 'signature',
                'name' => 'Kyoto Matcha Yuzu Cake',
                'slug' => 'kyoto-matcha-yuzu-cake',
                'description' => 'Dibuat khusus sesuai pesanan menggunakan bubuk matcha Uji dan lapisan krim jeruk yuzu yang harum dan segar.',
                'allergen_info' => 'Mengandung susu, telur, dan gluten (gandum).',
                'fulfillment_mode' => FulfillmentMode::MadeToOrder,
                'lead_time_hours' => 24,
                'is_featured' => false,
                'images' => [
                    ['path' => '/images/demo/matcha-yuzu-main.png', 'alt' => 'Kyoto Matcha Yuzu Cake dengan taburan bubuk matcha', 'primary' => true],
                ],
                'variants' => [
                    ['size_code' => 'M', 'size_label' => 'Medium', 'sku' => 'MYC-M', 'diameter_cm' => 14, 'serving_label' => '4–6 porsi', 'price_rp' => 175000, 'stock_qty' => null],
                    ['size_code' => 'L', 'size_label' => 'Large', 'sku' => 'MYC-L', 'diameter_cm' => 18, 'serving_label' => '8–10 porsi', 'price_rp' => 260000, 'stock_qty' => null],
                ],
            ],
        ];

        foreach ($products as $item) {
            $product = Product::updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'category_id' => $categoryMap[$item['category']]->id,
                    'name' => $item['name'],
                    'description' => $item['description'],
                    'allergen_info' => $item['allergen_info'],
                    'fulfillment_mode' => $item['fulfillment_mode'],
                    'lead_time_hours' => $item['lead_time_hours'],
                    'is_featured' => $item['is_featured'],
                    'is_active' => true,
                    'archived_at' => null,
                ],
            );

            foreach ($item['images'] as $index => $img) {
                ProductImage::updateOrCreate(
                    [
                        'product_id' => $product->id,
                        'image_path' => $img['path'],
                    ],
                    [
                        'alt_text' => $img['alt'],
                        'sort_order' => $index,
                        'is_primary' => $img['primary'],
                    ],
                );
            }

            foreach ($item['variants'] as $vIndex => $variant) {
                ProductVariant::updateOrCreate(
                    [
                        'product_id' => $product->id,
                        'size_code' => $variant['size_code'],
                    ],
                    [
                        'size_label' => $variant['size_label'],
                        'sku' => $variant['sku'],
                        'diameter_cm' => $variant['diameter_cm'],
                        'serving_label' => $variant['serving_label'],
                        'price_rp' => $variant['price_rp'],
                        'stock_qty' => $variant['stock_qty'],
                        'reserved_qty' => 0,
                        'is_active' => true,
                        'archived_at' => null,
                        'sort_order' => $vIndex,
                    ],
                );
            }
        }

        for ($day = 1; $day <= 7; $day++) {
            $slotStart = now()->addDays($day)->setTime(10, 0, 0);
            ProductionSlot::updateOrCreate(
                ['slot_start' => $slotStart],
                [
                    'slot_label' => $slotStart->translatedFormat('d M Y · 10.00 WIB'),
                    'capacity' => 8,
                    'is_active' => true,
                ],
            );
        }
    }
}
