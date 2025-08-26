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
		Schema::create('daily_logs', function (Blueprint $table) {
			$table->id();
			$table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
			$table->foreignId('supervisor_id')->constrained('users')->onDelete('cascade');
			$table->date('arrival_date')->index();
			$table->string('arrival_time')->nullable();
			$table->string('departure_time')->nullable();
			$table->text('task_performed')->nullable();
			$table
				->enum('status', ['draft', 'submitted', 'approved', 'rejected'])
				->default('draft')
				->index();

			$table->foreignId('approved_by')->nullable()->constrained('users');
			$table->timestamp('approved_at')->nullable();
			$table->timestamp('submitted_at')->nullable();

			$table->timestamps();
			$table->foreignIdFor(\App\Models\User::class, 'created_by');
			$table->foreignIdFor(\App\Models\User::class, 'updated_by');
			$table->index(['project_id']);
		});

		Schema::create('daily_log_conditions', function (Blueprint $table) {
			$table->id();
			$table->foreignId('daily_log_id')->constrained('daily_logs')->onDelete('cascade');
			//weather
			$table->string('temperature')->nullable();
			$table->string('conditions', 50)->nullable();
			$table->text('weather_notes')->nullable();
			//delays
			$table->boolean('weather_delay')->default(false);
			$table->boolean('schedule_delay')->default(false);
			$table->text('weather_delay_notes')->nullable();
			$table->text('schedule_delay_notes')->nullable();
			//site conditions
			$table->string('site_condition')->nullable();
			$table->text('site_condition_notes')->nullable();
			$table->string('site_name')->nullable();
			$table->json('users_id')->nullable();
			//notes
			$table->string('employee_work_notes')->nullable();
			$table->boolean('visitor_status')->default(false);
			$table->string('visitor_notes')->nullable();
			$table->string('other_notes')->nullable();

			$table->timestamps();
			$table->index(['id', 'daily_log_id']);
		});

		Schema::create('dynamic_forms', function (Blueprint $table) {
			$table->id();
			$table->string('module_name', 255);
			$table->json('form_fields');
			$table->string('name', 255)->nullable();
			$table->string('description', 255)->nullable();
			$table->string('type')->nullable();
			$table->json('attachments')->nullable();
			$table->boolean('enabled')->default(false);
			$table->unsignedBigInteger('created_by')->nullable();
			$table->unsignedBigInteger('updated_by')->nullable();
			$table->timestamps();
		});

		Schema::create('time_cards', function (Blueprint $table) {
			$table->id();
			$table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
			$table->timestamp('check_in')->nullable();
			$table->timestamp('check_out')->nullable();
			$table->decimal('total_working_hours', 8, 2)->nullable();
			$table->string('cost_code')->nullable();
			$table->string('task_notes')->nullable();
			$table->boolean('is_injury')->default(false);
			$table->enum('status', ['checked_in', 'paused', 'resumed', 'checked_out'])->default('checked_in');
			$table->integer('paused_duration')->default(0);
			$table->timestamp('last_paused_at')->nullable();
			$table->foreignId('created_by')->constrained('users')->onDelete('cascade');
			$table->foreignId('updated_by')->constrained('users')->onDelete('cascade');
			$table->timestamps();
			$table->decimal('paused_duration', 10, 2)->default(0)->change();
			$table->index(['project_id', 'id']);
		});

		Schema::create('materials', function (Blueprint $table) {
			$table->id();
			$table->string('name')->nullable(); // Make required and use string instead of text
			$table->string('unit_of_measure')->nullable(); // Add unit of measure
			$table->string('description')->nullable();
			$table->boolean('active')->default(true);
			$table->string('code')->unique()->nullable();
			$table->timestamps();
			$table->index(['code', 'unit_of_measure']);
		});

		Schema::create('units', function (Blueprint $table) {
			$table->id();
			$table->string('name'); // e.g., "Kilogram", "Piece"
			$table->string('abbreviation', 20); // e.g., "kg", "pcs", "m³"
			$table->timestamps();
		});


		Schema::create('delivered_materials', function (Blueprint $table) {
			$table->id();
			$table->foreignId('daily_log_id')->constrained('daily_logs')->onDelete('cascade');
			$table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
			$table->string('delivered_by')->nullable();
			$table->string('time')->nullable();
			$table->text('notes')->nullable();
			$table->foreignId('unit_id')->nullable()->constrained('units');
			$table->timestamps();

			// Add indexes
			$table->index(['project_id', 'delivered_by']);
		});

		Schema::create('used_materials', function (Blueprint $table) {
			$table->id();
			$table->foreignId('daily_log_id')->constrained('daily_logs')->onDelete('cascade');
			$table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
			$table->foreignId('material_id')->constrained('materials')->onDelete('cascade'); // Added material reference
			$table->integer('quantity_used')->nullable();
			$table->text('notes')->nullable();
			$table->foreignId('unit_id')->nullable()->constrained('units');
			$table->timestamps();
		});

		Schema::create('material_notes', function (Blueprint $table) {
			$table->id();
			$table->foreignId('daily_log_id')->constrained('daily_logs')->onDelete('cascade');
			$table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
			$table->text('notes')->nullable();
			$table->timestamps();
		});

		Schema::create('equipments', function (Blueprint $table) {
			$table->id();
			$table->string('name')->nullable();
			$table->string('description')->nullable();
			$table->boolean('active')->default(true);
			$table->timestamps();
		});
		Schema::create('delivered_equipments', function (Blueprint $table) {
			$table->id();
			$table->foreignId('daily_log_id')->constrained('daily_logs')->onDelete('cascade');
			$table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
			$table->foreignId('equipment_id')->constrained('equipments')->onDelete('cascade');
			$table->string('delivered_by')->nullable();
			$table->time('time')->nullable();
			$table->enum('return_status', ['returned', 'show_until_returned'])->nullable();
			$table->text('notes')->nullable();
			$table->enum('ownership_status', ['rental', 'owned'])->nullable();
			$table->timestamps();

			// Add indexes
			$table->index(['project_id', 'equipment_id']);
			$table->index('delivered_by');
		});

		Schema::create('used_equipments', function (Blueprint $table) {
			$table->id();
			$table->foreignId('daily_log_id')->constrained('daily_logs')->onDelete('cascade');
			$table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
			$table->foreignId('equipment_id')->constrained('equipments')->onDelete('cascade'); // Added equipment reference
			$table->text('cost_code')->nullable();
			$table->text('description')->nullable();
			$table->text('hours')->nullable();
			$table->text('notes')->nullable();
			$table->json('operator_ids')->nullable();
			$table->timestamps();
		});

		Schema::create('equipment_notes', function (Blueprint $table) {
			$table->id();
			$table->foreignId('daily_log_id')->constrained('daily_logs')->onDelete('cascade');
			$table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
			$table->text('notes')->nullable();
			$table->timestamps();
		});

		Schema::create('issues_and_concerns', function (Blueprint $table) {
			$table->id();
			$table->foreignId('daily_log_id')->constrained('daily_logs')->onDelete('cascade');
			$table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
			$table->string('category')->nullable();
			$table->string('type')->nullable();
			$table->text('description')->nullable();
			$table->time('time')->nullable();
			$table->json('team')->nullable();
			$table->json('attachments')->nullable();
			$table->timestamps();
		});

		Schema::create('surveys', function (Blueprint $table) {
			$table->id();
			$table->foreignId('daily_log_id')->constrained('daily_logs')->onDelete('cascade');
			$table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
			$table->index(['daily_log_id', 'project_id']);
			$table->timestamps();
		});

		Schema::create('daily_log_attachments', function (Blueprint $table) {
			$table->id();
			$table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
			$table->foreignId('daily_log_id')->constrained('daily_logs')->onDelete('cascade');
			$table->string('file_name');
			$table->string('file_path')->nullable();
			$table->enum('folder_type', ['WORK_LOGS', 'MATERIALS', 'EQUIPMENTS', 'SURVEY'])->default('WORK_LOGS');
			$table->string('mime')->nullable();
			$table->integer('size')->nullable();
			$table->timestamps();
			$table->boolean('file_exist')->default(false);
			$table->foreignIdFor(\App\Models\User::class, 'created_by');
			$table->foreignIdFor(\App\Models\User::class, 'updated_by');
		});

		Schema::create('survey_questions', function (Blueprint $table) {
			$table->id();
			$table->foreignId('survey_id')->constrained('surveys')->onDelete('cascade');
			$table->string('question')->nullable();
			$table->string('answer')->nullable();
			$table->text('description')->nullable();
			$table->foreignId('attachments')->nullable()->constrained('daily_log_attachments')->onDelete('set null');
			$table->index(['survey_id']);
			$table->timestamps();
		});

		Schema::create('delivered_material_items', function (Blueprint $table) {
			$table->id();
			$table->foreignId('delivered_material_id')->constrained('delivered_materials')->onDelete('cascade');
			$table->foreignId('material_id')->constrained('materials')->onDelete('cascade');
			$table->foreignId('unit_id')->constrained('units')->onDelete('cascade');
			$table->integer('quantity')->nullable();
			$table->timestamps();
			$table->unique(['delivered_material_id', 'material_id']);
			$table->index(['delivered_material_id', 'material_id', 'unit_id']);
		});

		Schema::create('material_categories', function (Blueprint $table) {
			$table->id();
			$table->string('name')->unique();
			$table->string('code')->unique()->nullable();
			$table->timestamps();

			$table->index(['name', 'code']);
		});

		Schema::create('material_category_material', function (Blueprint $table) {
			$table->id();
			$table->foreignId('material_id')->constrained('materials')->onDelete('cascade');
			$table->foreignId('material_category_id')->constrained('material_categories')->onDelete('cascade');
			$table->timestamps();

			$table->unique(['material_id', 'material_category_id']); // Prevent duplicates
		});
	}

	/**
	 * Reverse the migrations.
	 */
	public function down(): void
	{
		Schema::dropIfExists('daily_log_conditions');
		Schema::dropIfExists('daily_logs');
		Schema::dropIfExists('dynamic_forms');

		Schema::dropIfExists('survey_questions');
		Schema::dropIfExists('daily_log_attachments');
		Schema::dropIfExists('surveys');
		Schema::dropIfExists('issues_and_concerns');
		Schema::dropIfExists('equipment_notes');
		Schema::dropIfExists('used_equipments');
		Schema::dropIfExists('delivered_equipments');
		Schema::dropIfExists('equipments');
		Schema::dropIfExists('material_notes');
		Schema::dropIfExists('used_materials');
		Schema::dropIfExists('delivered_materials');
		Schema::dropIfExists('materials');
		Schema::dropIfExists('units');
		Schema::dropIfExists('time_cards');
		Schema::dropIfExists('delivered_material_items');
		Schema::dropIfExists('material_categories');
		Schema::dropIfExists('material_category_material');
	}
};
