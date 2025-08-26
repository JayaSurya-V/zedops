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
		Schema::create('request_configurations', function (Blueprint $table) {
			$table->id();
			$table->enum('request_type', ['material_request', 'purchase_request', 'transfer_request'])->nullable();
			$table->string('prefix')->nullable();
			$table->unsignedInteger('next_serial_number')->default(1)->nullable();
			$table->string('suffix')->nullable();
			$table->timestamps();


			$table->index('request_type');
		});
	}

	/**
	 * Reverse the migrations.
	 */
	public function down(): void
	{
		Schema::dropIfExists('request_configurations');
	}
};
