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
		Schema::create('companies', function (Blueprint $table) {
			$table->bigIncrements('id');
			$table->string('email', 255)->unique();
			$table->string('name', 255);
			$table->enum('subscription_status', ['Active', 'Inactive']);
			$table->integer('plan_id')->nullable();
			$table->string('phone', 50)->nullable();
			$table->text('address')->nullable();
			$table->text('city')->nullable();
			$table->text('country_state')->nullable();
			$table->integer('zip')->nullable();
			$table->string('website', 255)->nullable();
			$table->string('logo', 255)->nullable();
			$table->string('header_image', 255)->nullable();
			$table->string('industry_type', 255)->nullable();
			$table->softDeletes();
			$table->timestamps();
		});

		Schema::create('contractors', function (Blueprint $table) {
			$table->bigIncrements('id');
			$table->string('email', 255)->unique();
			$table->string('name', 255);
			$table->string('phone', 50)->nullable();
			$table->text('address')->nullable();
			$table->text('city')->nullable();
			$table->text('country_state')->nullable();
			$table->integer('zip')->nullable();
			$table->string('website', 255)->nullable();
			$table->string('industry_type', 255)->nullable();
			$table->json('dynamic_values')->nullable();
			$table->softDeletes();
			$table->timestamps();
			$table->unsignedBigInteger('created_by')->nullable();
		});

		Schema::create('vendors', function (Blueprint $table) {
			$table->bigIncrements('id');
			$table->string('email', 255)->unique();
			$table->string('name', 255);
			$table->string('phone', 50)->nullable();
			$table->text('address')->nullable();
			$table->text('city')->nullable();
			$table->text('country_state')->nullable();
			$table->integer('zip')->nullable();
			$table->string('website', 255)->nullable();
			$table->string('industry_type', 255)->nullable();
			$table->json('dynamic_values')->nullable();
			$table->softDeletes();
			$table->timestamps();
			$table->unsignedBigInteger('created_by')->nullable();
		});

		Schema::create('branches', function (Blueprint $table) {
			$table->bigIncrements('id');
			$table->string('email', 255)->unique();
			$table->string('name', 255);
			$table->string('phone', 50)->nullable();
			$table->text('address')->nullable();
			$table->text('city')->nullable();
			$table->text('country_state')->nullable();
			$table->integer('zip')->nullable();
			$table->foreignId('branch_manager_id')->nullable()->onDelete('set null');
			$table->string('website', 255)->nullable();
			$table->string('logo', 255)->nullable();
			$table->string('header_image', 255)->nullable();
			$table->enum('industry_type', ['Construction', 'Engineering']);
			$table->softDeletes();
			$table->timestamps();
			$table->unsignedBigInteger('created_by')->nullable();
		});

		Schema::create('employees', function (Blueprint $table) {
			$table->id();
			$table->unsignedBigInteger('user_id')->nullable();
			$table->unsignedBigInteger('branch_id')->nullable();
			$table->unsignedBigInteger('company_id')->nullable();
			$table->string('first_name', 255);
			$table->string('last_name', 255);
			$table->string('email', 255)->unique();
			$table->string('phone', 50)->nullable();
			$table->enum('employment_type', ['vendor', 'contractor', 'internal'])->nullable();
			$table->string('job_title', 255)->nullable();
			$table->string('classification', 255)->nullable();
			$table->boolean('manager_id')->nullable();
			$table->string('emergency_contact_name', 255)->nullable();
			$table->string('emergency_contact_relationship', 255)->nullable();
			$table->string('emergency_contact_phone', 255)->nullable();
			$table->json('dynamic_values')->nullable();
			$table->string('emp_id', 255)->unique()->nullable();
			$table->softDeletes();
			$table->timestamps();
			$table->unsignedBigInteger('created_by')->nullable();

			$table->foreign('user_id')->references('id')->on('users')->onDelete('set null');
			$table->foreign('branch_id')->references('id')->on('branches');
		});

		Schema::table('users', function (Blueprint $table) {
			$table->unsignedBigInteger('employee_id')->nullable()->after('password');
			$table->boolean('onboarded')->default(false)->after('password');
			$table->foreign('employee_id')->references('id')->on('employees');
			$table->unsignedBigInteger('company_id')->nullable()->after('employee_id');
			$table->enum('employment_type', ['vendor', 'contractor', 'internal'])->nullable();
			$table->foreignIdFor(\App\Models\User::class, 'convert_by')->nullable();
		});
	}

	/**
	 * Reverse the migrations.
	 */
	public function down(): void
	{
		Schema::table('users', function (Blueprint $table) {
			$table->dropForeign(['employee_id']);
			$table->dropColumn('employee_id');
			$table->dropColumn('onboarded');
		});
		Schema::table('employees', function (Blueprint $table) {
			$table->dropForeign(['branch_id']);
		});
		Schema::dropIfExists('contractors');
		Schema::dropIfExists('vendors');

		Schema::dropIfExists('employees');
		Schema::dropIfExists('branches');
	}
};
