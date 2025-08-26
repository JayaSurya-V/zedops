<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
	/**
	 * Run the migrations.
	 */
	public function up(): void
	{
		Schema::create('activity_logs', function (Blueprint $table) {
			$table->id();
			$table->foreignId('user_id')->nullable()->constrained()->onDelete('set null'); // Who performed the action
			$table->string('module');            // e.g. 'daily_logs', 'inspections'
			$table->string('action');            // e.g. 'created', 'updated', 'deleted'
			$table->unsignedBigInteger('record_id'); // ID of the record affected
			$table->json('changes')->nullable();     // Old and new values
			$table->string('description')->nullable(); // Human readable description
			$table->ipAddress('ip_address')->nullable();
			$table->string('user_agent')->nullable();
			$table->timestamps();
		});
	}

	/**
	 * Reverse the migrations.
	 */
	public function down(): void
	{
		Schema::dropIfExists('activity_logs');
	}
};
