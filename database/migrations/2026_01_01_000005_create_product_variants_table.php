<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_variants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->restrictOnDelete();
            $table->string('size_code', 24);
            $table->string('size_label', 60);
            $table->string('sku', 64)->unique();
            $table->unsignedSmallInteger('diameter_cm')->nullable();
            $table->string('serving_label', 60)->nullable();
            $table->unsignedBigInteger('price_rp');
            $table->unsignedInteger('stock_qty')->nullable();
            $table->unsignedInteger('reserved_qty')->default(0);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamp('archived_at')->nullable()->index();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();

            $table->unique(['product_id', 'size_code']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_variants');
    }
};
