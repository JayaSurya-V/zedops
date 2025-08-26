<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InspectionTemplateProject extends Model {
	protected $fillable = ['project_id', 'dynamic_form_id', 'created_by', 'updated_by'];

	public function inspectionTemplate() {
		return $this->belongsTo(DynamicForm::class, 'dynamic_form_id', 'id');
	}
}
