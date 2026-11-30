<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            $table->unsignedInteger('workload_minutes')->nullable();
        });

        DB::table('courses')
            ->whereNotNull('workload_hours')
            ->update(['workload_minutes' => DB::raw('workload_hours * 60')]);

        Schema::table('courses', function (Blueprint $table) {
            $table->dropColumn('workload_hours');
        });
    }

    public function down(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            $table->unsignedSmallInteger('workload_hours')->nullable();
        });

        DB::table('courses')
            ->whereNotNull('workload_minutes')
            ->update(['workload_hours' => DB::raw('NULLIF(ROUND(workload_minutes / 60.0), 0)')]);

        Schema::table('courses', function (Blueprint $table) {
            $table->dropColumn('workload_minutes');
        });
    }
};
