<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('reference_code')->unique();
            $table->string('title');
            $table->enum('workspace', ['personal', 'business'])->default('personal');
            $table->enum('type', ['income', 'expense'])->default('expense');
            $table->string('category');
            $table->decimal('amount', 12, 2);
            $table->date('entry_date');
            $table->string('payment_method')->default('UPI');
            $table->boolean('tax_deductible')->default(false);
            $table->text('note')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'workspace', 'type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('expenses');
    }
};
