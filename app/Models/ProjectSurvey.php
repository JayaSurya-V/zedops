<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProjectSurvey extends Model {
	protected $fillable = ['dynamic_forms_id', 'project_id'];

	public function project() {
		return $this->hasOne(Project::class, 'dynamic_forms_id', 'id');
	}
}
