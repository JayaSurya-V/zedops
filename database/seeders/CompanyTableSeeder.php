<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CompanyTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('companies')->insert([
            [
                'email' => 'zedops@gmail.com',
                'name' => 'Zedops',
                'subscription_status' => 'Active',
                'plan_id' => 1,
                'phone' => '917890000000',
                'address' => '123 Main Street, City, Country',
                'website' => 'https://zedops.com',
                'logo' => null,
                'header_image' => null,
                'industry_type' => 'Construction',
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ],
        ]);
    }
}
