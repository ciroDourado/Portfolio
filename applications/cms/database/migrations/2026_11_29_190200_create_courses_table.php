<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('courses', function (Blueprint $table) {
            $table->id();
            $table->uuid()->unique();
            $table->string('title');
            $table->string('issuer');
            $table->text('description')->nullable();
            $table->unsignedSmallInteger('workload_hours')->nullable();
            $table->date('completed_at')->nullable();
            $table->string('credential_id')->nullable();
            $table->string('credential_url', 2048)->nullable();
            $table->string('certificate_url')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('courses');
    }
};
