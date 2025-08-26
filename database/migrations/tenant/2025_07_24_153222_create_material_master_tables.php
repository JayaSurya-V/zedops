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
		Schema::create('material_master_categories', function (Blueprint $table) {
			$table->id('id');
			$table->foreignId('parent_id')->nullable()->constrained('material_master_categories')->onDelete('cascade');

			$table->string('name')->nullable();
			$table->text('description')->nullable();
			$table->string('code_prefix')->nullable();
			$table->unsignedInteger('starting_serial_no')->nullable();

			$table->timestamps();
			$table->boolean('is_main_category')->default(true);
			$table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
			$table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();


			$table->index(['parent_id', 'created_by', 'updated_by', 'name', 'code_prefix', 'starting_serial_no']);
		});


		Schema::create('material_brands', function (Blueprint $table) {
			$table->id('id');
			$table->string('name')->unique();
			$table->text('description')->nullable();
			$table->timestamps();
		});


		Schema::create('master_materials', function (Blueprint $table) {
			$table->id('id');

			// Basic Details
			$table->string('item_code')->unique()->nullable();
			$table->foreignId('main_category_id')->nullable()->constrained('material_master_categories')->nullOnDelete();
			$table->foreignId('sub_category_id')->nullable()->constrained('material_master_categories')->nullOnDelete();
			$table->string('item_type')->nullable();
			$table->string('name')->nullable();
			$table->foreignId('brand_id')->nullable()->constrained('material_brands')->nullOnDelete();
			$table->string('model')->nullable();
			$table->foreignId('uom_id')->nullable()->constrained('units')->nullOnDelete();
			$table->text('description')->nullable();

			// Inventory & Pricing
			$table->foreignId('inventory_account_id')->nullable();
			$table->decimal('opening_stock_qty')->nullable();
			$table->decimal('unit_price')->nullable();
			$table->foreignId('currency_id')->nullable()->constrained('currencies')->nullOnDelete();

			// Specific Details
			$table->decimal('dimension_length')->nullable();
			$table->decimal('dimension_width')->nullable();
			$table->decimal('dimension_height')->nullable();
			$table->string('dimension_unit')->nullable();

			$table->decimal('weight')->nullable();
			$table->string('weight_unit')->nullable();

			$table->string('color')->nullable();
			$table->decimal('size')->nullable();
			$table->string('size_unit')->nullable();

			$table->text('packaging_details')->nullable();
			$table->text('specification_desc')->nullable();
			$table->string('country')->nullable();
			$table->text('storage_details')->nullable();
			$table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
			$table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();

			$table->timestamps();


			$table->index(['item_code', 'main_category_id', 'sub_category_id', 'brand_id', 'uom_id', 'currency_id']);
		});
	}

	/**
	 * Reverse the migrations.
	 */
	public function down(): void
	{
		Schema::dropIfExists('material_master_categories');
		Schema::dropIfExists('master_materials');
	}
};
