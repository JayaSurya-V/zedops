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
		Schema::create('incidents', function (Blueprint $table) {
			$table->id();
			$table->foreignId('project_id')->constrained()->onDelete('cascade');
			$table->string('incident_name');
			$table->enum('status', ['Yes', 'No'])->default('Yes');
			$table->boolean('recordable')->default(false);
			$table->json('attachments')->nullable();

			// Incident Details
			$table->date('incident_date');
			$table->string('incident_time');
			$table->string('illness_injury_type')->nullable();
			$table->string('incident_location')->nullable();

			// Employee Info
			$table->json('employee_ids')->nullable();
			$table->date('date_of_hire')->nullable();

			// Investigation
			$table->text('injury_description')->nullable();
			$table->text('activity_prior')->nullable();
			$table->text('incident_recount')->nullable();
			$table->text('body_effect')->nullable();
			$table->text('harm_source')->nullable();

			// Outcome
			$table->boolean('treated_in_er')->default(false);
			$table->boolean('hospitalized')->default(false);
			$table->string('incident_outcome')->nullable();
			$table->integer('days_away_from_work')->default(0);
			$table->integer('job_transfer_days')->default(0);
			$table->date('date_of_death')->nullable();
			$table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
			$table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
			$table->string('signature')->nullable();
			$table->timestamps();
		});
	}

	/**
	 * Reverse the migrations.
	 */
	public function down(): void
	{
		Schema::dropIfExists('incidents');
	}
};
