<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
	/**
	 * Run the migrations.
	 */
	public function up(): void {
		Schema::create('project_surveys', function (Blueprint $table) {
			$table->id();
			$table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
			$table->foreignId('dynamic_forms_id')->constrained('dynamic_forms')->cascadeOnDelete();
			$table->string('name')->nullable();
			$table->date('due_date')->nullable();
			$table->enum('status', ['draft', 'published', 'archived'])->default('draft');
			$table->unsignedBigInteger('created_by')->nullable();
			$table->unsignedBigInteger('updated_by')->nullable();
			$table->timestamps();
		});
	}

	/**
	 * Reverse the migrations.
	 */
	public function down(): void {
		Schema::dropIfExists('project_surveys');
	}
};
