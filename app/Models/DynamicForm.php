<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DynamicForm extends Model
{
	use HasFactory;
	protected $fillable = [
		'module_name',
		'form_fields',
		'created_by',
		'updated_by',
		'name',
		'description',
		'type',
		'attachments',
		'created_at',
		'updated_at',
		'enabled',
	];

	public function projectSurvey()
	{
		return $this->hasMany(ProjectSurvey::class, 'dynamic_forms_id', 'id');
	}
	public function inspectionTemplateProject()
	{
		return $this->hasMany(InspectionTemplateProject::class, 'dynamic_form_id', 'id');
	}
	public function creator()
	{
		return $this->belongsTo(User::class, 'created_by', 'id');
	}
	public function updater()
	{
		return $this->belongsTo(User::class, 'updated_by', 'id');
	}
}
