<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('fuel_purchases', function (Blueprint $table) {
            $table->boolean('is_exception')->default(false)->after('receipt_ref');
            $table->string('exception_type')->nullable()->after('is_exception'); // OVER_TOLERANCE, UNDER_TOLERANCE, MISSING_RECEIPT
            $table->text('exception_notes')->nullable()->after('exception_type');
        });
    }

    public function down(): void
    {
        Schema::table('fuel_purchases', function (Blueprint $table) {
            $table->dropColumn(['is_exception', 'exception_type', 'exception_notes']);
        });
    }
};
