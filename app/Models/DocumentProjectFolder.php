<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DocumentProjectFolder extends Model {
	protected $fillable = ['project_id', 'file_id'];

	public function file() {
		return $this->belongsTo(File::class, 'file_id', 'id');
	}
}
