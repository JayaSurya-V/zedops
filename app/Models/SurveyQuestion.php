<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\DailyLogAttachment;

class SurveyQuestion extends Model {
	protected $fillable = ['survey_id', 'question', 'answer', 'description', 'attachments'];

	public function survey() {
		return $this->belongsTo(Survey::class, 'survey_id');
	}

	public function attachments() {
		return $this->belongsTo(DailyLogAttachment::class, 'attachments', 'id');
	}

	public function attachment_file() {
		return $this->belongsTo(DailyLogAttachment::class, 'attachments', 'id');
	}
}
