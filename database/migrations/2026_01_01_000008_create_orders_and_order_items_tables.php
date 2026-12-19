<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number', 40)->unique();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('access_token_hash', 64)->unique();
            $table->string('checkout_idempotency_key', 100)->unique();
            $table->string('contact_name', 120);
            $table->string('contact_phone', 40);
            $table->string('contact_email', 160);
            $table->string('delivery_method', 24);
            $table->string('delivery_zone', 64)->nullable();
            $table->text('address_snapshot')->nullable();
            $table->string('requested_slot', 120)->nullable();
            $table->foreignId('production_slot_id')->nullable()->constrained('production_slots')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->unsignedBigInteger('subtotal_rp');
            $table->unsignedBigInteger('delivery_fee_rp')->default(0);
            $table->unsignedBigInteger('discount_rp')->default(0);
            $table->unsignedBigInteger('total_rp');
            $table->string('order_status', 32)->index();
            $table->string('payment_status', 32)->index();
            $table->timestamp('expires_at')->nullable()->index();
            $table->timestamps();

            $table->index('created_at');
        });

        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('variant_id')->constrained('product_variants')->restrictOnDelete();
            $table->string('product_name_snapshot', 160);
            $table->string('size_code_snapshot', 24);
            $table->string('size_label_snapshot', 60);
            $table->string('sku_snapshot', 64);
            $table->unsignedBigInteger('unit_price_rp');
            $table->unsignedInteger('quantity');
            $table->unsignedBigInteger('line_total_rp');
            $table->string('personalization', 120)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
    }
};
