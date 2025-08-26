<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
	/**
	 * Run the migrations.
	 */
	public function up(): void
	{
		Schema::create('inspections', function (Blueprint $table) {
			$table->id();
			$table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
			$table->foreignId('dynamic_form_id')->constrained('dynamic_forms')->onDelete('cascade');
			$table->string('name')->nullable();
			$table->text('description')->nullable();
			$table->string('inspection_type')->nullable();
			$table->json('dynamic_data')->nullable();
			$table->json('attachments')->nullable();
			$table->string('signature')->nullable();
			$table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
			$table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
			$table->timestamps();
		});

		Schema::create('inspection_template_projects', function (Blueprint $table) {
			$table->id();
			$table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
			$table->foreignId('dynamic_form_id')->constrained('dynamic_forms')->onDelete('cascade');
			$table->foreignId('created_by')->constrained('users')->onDelete('cascade');
			$table->foreignId('updated_by')->constrained('users')->onDelete('cascade');
			$table->timestamps();
		});
	}

	/**
	 * Reverse the migrations.
	 */
	public function down(): void
	{
		Schema::dropIfExists('inspection');
		Schema::dropIfExists('inspection_template_projects');
	}
};
