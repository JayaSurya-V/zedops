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
		Schema::create('entity_material_category_pivots', function (Blueprint $table) {
			$table->id();

			$table->unsignedBigInteger('material_category_id')->nullable()->index();

			// Add vendor_id and contractor_id columns before setting foreign keys
			$table->unsignedBigInteger('entity_id')->nullable()->index();

			// Now define the foreign key constraints
			$table->foreign('entity_id')->references('id')->on('vendors')->onDelete('cascade');

			$table->timestamps();
		});
	}

	/**
	 * Reverse the migrations.
	 */
	public function down(): void
	{
		Schema::dropIfExists('entity_material_category_pivot');
	}
};
