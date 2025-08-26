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
		Schema::create('customers', function (Blueprint $table) {
			$table->id();
			$table->string('name', 255);
			$table->string('phone', 15)->nullable();
			$table->string('email', 255)->unique();
			$table->string('address_line1', 255)->nullable();
			$table->string('address_line2', 255)->nullable();
			$table->string('city', 100)->nullable();
			$table->string('state', 100)->nullable();
			$table->string('postal_code', 20)->nullable();
			$table->string('country', 100)->nullable();
			$table->json('dynamic_values')->nullable();
			$table->foreignIdFor(\App\Models\User::class, 'created_by');
			$table->timestamps();
		});

		Schema::create('currencies', function (Blueprint $table) {
			$table->id();
			$table->string('code')->unique()->nullable(); // e.g., USD, EUR, INR
			$table->string('name')->nullable()->default(''); // e.g., US Dollar
			$table->string('symbol')->nullable()->default(''); // e.g., $, €, ₹
			$table->decimal('exchange_rate', 15, 6)->default(1.0)->nullable(); // base vs. default
			$table->string('flag')->nullable();
			$table->string('country')->nullable();
			$table->boolean('is_default')->default(false);
			$table->timestamps();
		});

		Schema::create('projects', function (Blueprint $table) {
			$table->id();
			$table->string('project_id', 255)->unique();
			$table->string('project_name', 255);
			$table->enum('status', ['on_going', 'bidding', 'on_hold', 'completed', 'others'])->nullable();
			$table->foreignId('customer_id')->constrained('customers')->onDelete('cascade');
			$table->string('type', 225);
			$table->decimal('project_value', 15, 2)->nullable();
			$table->date('start_date')->nullable();
			$table->date('end_date')->nullable();
			$table->json('dynamic_values')->nullable();
			$table->foreignId('currency_id')->nullable()->constrained('currencies')->nullOnDelete();
			$table->foreignIdFor(\App\Models\User::class, 'created_by');
			$table->foreignIdFor(\App\Models\User::class, 'updated_by');
			$table->timestamps();
		});

		Schema::create('project_locations', function (Blueprint $table) {
			$table->id();
			$table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
			$table->string('location', 255)->nullable();
			$table->string('city', 100)->nullable();
			$table->string('country', 100)->nullable();
			$table->string('state', 100)->nullable();
			$table->decimal('lat', 10, 8)->nullable();
			$table->decimal('lng', 11, 8)->nullable();
			$table->timestamps();
		});

		Schema::create('project_assignments', function (Blueprint $table) {
			$table->id('id');
			$table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
			$table->foreignId('user_id')->constrained('users')->onDelete('cascade');
			$table->unique(['project_id', 'user_id'], 'unique_project_user_assignment');
			$table->timestamps();
		});

		Schema::create('document_project_folders', function (Blueprint $table) {
			$table->id();
			$table->unsignedBigInteger('project_id');
			$table->foreign('project_id')->references('id')->on('projects')->onDelete('cascade');
			$table->unsignedBigInteger('file_id');
			$table->foreign('file_id')->references('id')->on('files')->onDelete('cascade');
			$table->timestamps();
		});
	}

	/**
	 * Reverse the migrations.
	 */
	public function down(): void
	{
		Schema::dropIfExists('project_assignments');
		Schema::dropIfExists('project_locations');
		Schema::dropIfExists('projects');
		Schema::dropIfExists('customers');
		Schema::dropIfExists('document_project_folders');
		Schema::dropIfExists('currencies');
	}
};
