<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('production_slots', function (Blueprint $table) {
            $table->id();
            $table->dateTime('slot_start')->unique();
            $table->string('slot_label', 100);
            $table->unsignedInteger('capacity');
            $table->unsignedInteger('reserved_capacity')->default(0);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('production_slots');
    }
};
