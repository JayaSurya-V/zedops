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
		Schema::create('rfqs', function (Blueprint $table) {
			$table->id();
			$table->string('rfq_number')->nullable()->unique();
			$table->foreignId('project_id')->nullable()->constrained('projects')->onDelete('cascade');
			$table->date('due_date')->nullable();
			$table->text('notes')->nullable();
			$table->enum('status', ['draft', 'open', 'pending', 'approved', 'rejected', 'completed'])->nullable();
			$table->foreignId('material_request_id')->nullable()->constrained('material_requests')->nullOnDelete();
			$table->foreignId('purchase_request_id')->nullable()->constrained('purchase_requests')->nullOnDelete();
			$table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
			$table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
			$table->timestamps();

			$table->index(['due_date', 'status']);
		});

		Schema::create('rfq_items', function (Blueprint $table) {
			$table->id();
			$table->foreignId('rfq_id')->nullable()->constrained('rfqs')->onDelete('cascade');
			$table->foreignId('material_id')->nullable()->constrained('master_materials')->nullOnDelete();
			$table->text('item_code')->nullable();
			$table->text('item_name')->nullable();
			$table->text('brand')->nullable();
			$table->text('model')->nullable();
			$table->text('required_qty')->nullable();
			$table->string('uom')->nullable();
			$table->timestamps();
		});
		Schema::create('rfq_vendors', function (Blueprint $table) {
			$table->id();
			$table->foreignId('rfq_id')->nullable()->constrained('rfqs')->onDelete('cascade');
			$table->foreignId('rfq_vendor_id')->nullable()->constrained('vendors')->onDelete('cascade');
			$table->boolean('email_sent')->nullable();
			$table->enum('status', ['mail_sent', 'draft', 'quotes_received', 'awaiting_quotes', 'closed'])->nullable();
			$table->timestamp('email_sent_at')->nullable();
			$table->text('email_subject')->nullable();
			$table->string('total_amount')->nullable();
			$table->json('email_body')->nullable();
			$table->json('email_cc')->nullable();
			$table->longText('delivery_terms')->nullable();
			$table->longText('payment_terms')->nullable();
			$table->longText('inclusive_notes')->nullable();
			$table->longText('exclusive_notes')->nullable();
			$table->string('currency')->nullable();
			$table->date('valid_until_date')->nullable();
			$table->json('attachments')->nullable();
			$table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
			$table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
			$table->timestamps();

			$table->unique(['rfq_id', 'rfq_vendor_id']);
		});
		Schema::create('rfq_vendor_quotes', function (Blueprint $table) {
			$table->id();
			$table->foreignId('rfq_vendor_id')->nullable()->constrained('rfq_vendors')->onDelete('cascade');
			$table->foreignId('rfq_id')->nullable()->constrained('rfqs')->onDelete('cascade');
			$table->foreignId('rfq_item_id')->nullable()->constrained('rfq_items')->onDelete('cascade');
			$table->string('availability')->nullable();
			$table->enum('status', ['quote_collected', 'draft', 'finalized', 'awaiting_finalization', 'rejected'])->nullable();
			$table->decimal('unit_price', 10, 2)->nullable();
			$table->decimal('available_qty', 10, 2)->nullable();
			$table->decimal('total_amount', 10, 2)->nullable();
			$table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
			$table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
			$table->timestamps();

			$table->index(['rfq_vendor_id', 'rfq_item_id', 'rfq_id']);
		});
	}

	/**
	 * Reverse the migrations.
	 */
	public function down(): void
	{
		Schema::dropIfExists('rfqs');
		Schema::dropIfExists('rfq_items');
		Schema::dropIfExists('rfq_vendors');
		Schema::dropIfExists('rfq_vendor_quotes');
	}
};
