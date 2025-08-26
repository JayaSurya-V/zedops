<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Survey extends Model {
	protected $fillable = ['daily_log_id', 'project_id'];
	public function questions() {
		return $this->hasMany(SurveyQuestion::class, 'survey_id');
	}
}
