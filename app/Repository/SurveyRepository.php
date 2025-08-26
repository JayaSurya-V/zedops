<?php

namespace App\Repository;

use App\Models\Survey;
use App\Models\SurveyQuestion;
use Illuminate\Support\Facades\DB;

class SurveyRepository {
	public function getSurvey($logId, $projectId) {
		return Survey::where('daily_log_id', $logId)
			->where('project_id', $projectId)
			->with([
				'questions' => function ($query) {
					$query->with('attachments');
				},
			])
			->get()
			->first();
	}

	public function storeSurveys($validatedData) {
		DB::beginTransaction();
		try {
			$survey = Survey::create([
				'daily_log_id' => $validatedData['daily_log_id'],
				'project_id' => $validatedData['project_id'],
			]);

			$surveyQuestions = collect($validatedData['surveys'])
				->map(function ($data) use ($survey) {
					return [
						'survey_id' => $survey->id,
						'question' => $data['question'],
						'answer' => $data['answers'],
						'description' => $data['description'],
						'attachments' => $data['attachments'] ?? null,
						'created_at' => now(),
						'updated_at' => now(),
					];
				})
				->toArray();

			SurveyQuestion::insert($surveyQuestions);
			DB::commit();
			return $survey;
		} catch (\Exception $e) {
			DB::rollBack();
			throw $e;
		}
	}

	public function updateSurveys($validatedData, $surveyId) {
		DB::beginTransaction();
		try {
			$surveyQuestion = SurveyQuestion::where('survey_id', $surveyId->id)->delete();
			$surveyQuestion = collect($validatedData['surveys'])
				->map(function ($data) use ($surveyId) {
					return [
						'survey_id' => $surveyId->id,
						'question' => $data['question'],
						'answer' => $data['answers'],
						'description' => $data['description'],
						'attachments' => $data['attachments'] ?? null,
						'created_at' => now(),
						'updated_at' => now(),
					];
				})
				->toArray();

			SurveyQuestion::insert($surveyQuestion);
			DB::commit();
			return $surveyId;
		} catch (\Exception $e) {
			DB::rollBack();
			throw $e;
		}
	}

	public function getSurveysById($surveyId) {
		return SurveyQuestion::where('survey_id', $surveyId)
			->with(['survey', 'attachments'])
			->get();
	}

	public function deleteSurvey($id) {
		return Survey::destroy($id);
	}
}
