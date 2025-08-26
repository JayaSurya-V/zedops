<?php

namespace Database\Seeders;

use App\Models\File;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class FileTableSeeder extends Seeder {
	/**
	 * Run the database seeds.
	 */
	public function run(): void {
		$file = new File();
		$file->name = 'admin@email.com';
		$file->is_folder = 1;
		$file->created_by = 1;
		$file->updated_by = 1;
		$file->makeRoot()->save();
	}
}
