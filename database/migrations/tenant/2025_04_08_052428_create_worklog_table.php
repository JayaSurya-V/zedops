<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
	/**
	 * Run the migrations.
	 */
	public function up(): void {
		Schema::create('work_logs', function (Blueprint $table) {
			$table->id();
			$table->timestamps();
			$table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
			$table->foreignId('daily_log_id')->constrained('daily_logs')->cascadeOnDelete();
			$table->string('activity_name')->nullable();
			$table->decimal('quantity', 10, 2)->nullable();
			$table->foreignId('unit_id')->constrained('units')->cascadeOnDelete();
			$table->json('team')->nullable();
			$table->string('work_type')->nullable();
			$table->json('attachments')->nullable();
		});
	}

	/**
	 * Reverse the migrations.
	 */
	public function down(): void {
		Schema::dropIfExists('work_logs');
	}
};
