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
		Schema::create('purchase_requests', function (Blueprint $table) {
			$table->id();

			$table->string('request_id')->nullable()->unique();
			$table->string('title')->nullable();
			$table->foreignId('project_id')->nullable()->constrained('projects')->nullOnDelete();
			$table->foreignId('source_project_id')->nullable()->constrained('projects')->nullOnDelete();
			$table->foreignId('source_location')->nullable();
			$table->date('due_date')->nullable();
			$table->enum('priority', ['Low', 'Medium', 'High'])->nullable();
			$table->foreignId('delivery_location')->nullable();
			$table->text('description')->nullable();
			$table->enum('status', ['Draft', 'Open', 'Pending', 'Approved', 'Rejected', 'Completed'])->nullable()->default('Draft');
			$table->json('assignee_id')->nullable();

			$table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
			$table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();

			$table->timestamps();

			$table->foreignId('material_request_id')->nullable()->constrained('material_requests')->nullOnDelete();

			$table->index(['request_id', 'project_id', 'priority', 'status']);
		});

		Schema::create('purchase_request_items', function (Blueprint $table) {
			$table->id();

			$table->foreignId('purchase_request_id')->constrained('purchase_requests')->onDelete('cascade');

			$table->foreignId('material_id')->constrained('master_materials')->nullOnDelete(); // Reference to master_materials
			$table->text('specifications')->nullable(); // Custom spec if needed

			$table->decimal('required_qty', 10, 2);     // Required Qty
			$table->text('notes')->nullable();

			$table->timestamps();
		});
	}

	/**
	 * Reverse the migrations.
	 */
	public function down(): void
	{
		Schema::dropIfExists('purchase_request_items');
		Schema::dropIfExists('purchase_requests');
	}
};
