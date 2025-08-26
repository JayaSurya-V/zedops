<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class BranchTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('branches')->insert([
            [
                'email' => 'info@branch.com',
                'name' => 'Construction Company branch',
                'phone' => '123-456-7890',
                'address' => '123 Main Street, City, Country',
                'website' => 'https://branch.com',
                'zip' => '8329',
                'logo' => null,
                'header_image' => null,
                'industry_type' => 'Construction',
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ],
        ]);
    }
}
