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

		Schema::create('request_types', function (Blueprint $table) {
			$table->id();
			$table->string('name');
			$table->string('slug')->unique();
			$table->boolean('is_system')->default(false);
			$table->timestamps();

			$table->index('name');
			$table->index('is_system');
			$table->index('slug');
		});

		Schema::create('requests', function (Blueprint $table) {
			$table->id();
			$table->unsignedBigInteger('request_type_id')->nullable()->after('id');
			$table->string('name');
			$table->string('request_id')->nullable();
			$table->string('number_prefix')->nullable();
			$table->json('dynamic_fields')->nullable();
			$table->string('status')->default('open');
			$table->json('attachments')->nullable();
			$table->json('comments')->nullable();
			$table->foreignId('project_id')->nullable()->constrained('projects')->onDelete('set null');
			$table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
			$table->foreignId('updated_by')->nullable()->constrained('users')->onDelete('set null');
			$table->timestamps();

			$table->foreign('request_type_id')->references('id')->on('request_types')->onDelete('set null');
			$table->index('request_type_id');
		});

		Schema::create('request_comments', function (Blueprint $table) {
			$table->id();
			$table->foreignId('request_id')->nullable()->constrained('requests')->onDelete('cascade');
			$table->text('comments')->nullable();
			$table->json('attachments')->nullable();
			$table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
			$table->foreignId('updated_by')->nullable()->constrained('users')->onDelete('set null');
			$table->timestamps();
		});

		Schema::create('request_templates', function (Blueprint $table) {
			$table->id();
			$table->unsignedBigInteger('request_type_id')->nullable();
			$table->string('request_id')->unique()->nullable();
			$table->string('name');
			$table->string('number_prefix');
			$table->json('dynamic_section_fields')->nullable();
			$table->string('status')->default('open');
			$table->text('description')->nullable();
			$table->json('attachments')->nullable();
			$table->foreignId('created_by')->nullable()->constrained('users');
			$table->foreignId('updated_by')->nullable()->constrained('users');

			$table->timestamps();
			$table->foreign('request_type_id')->references('id')->on('request_types')->onDelete('set null');
			$table->index('request_type_id');
		});

		Schema::create('request_project_pivots', function (Blueprint $table) {
			$table->id();
			$table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
			$table
				->foreignId('request_template_id')
				->constrained('request_templates')
				->onDelete('cascade');
			$table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
			$table->foreignId('updated_by')->nullable()->constrained('users')->onDelete('set null');
			$table->timestamps();
		});
	}

	/**
	 * Reverse the migrations.
	 */
	public function down(): void
	{
		Schema::dropIfExists('requests');
		Schema::dropIfExists('request_comments');
		Schema::dropIfExists('request_templates');
		Schema::dropIfExists('request_project_pivots');
		Schema::dropIfExists('request_types');
	}
};
