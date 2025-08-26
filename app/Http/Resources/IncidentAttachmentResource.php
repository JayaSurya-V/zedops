<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class IncidentAttachmentResource extends JsonResource
{
	/**
	 * Transform the resource into an array.
	 *
	 * @return array<string, mixed>
	 */
	public function toArray(Request $request): array
	{
		$files = $this->attachments ? json_decode($this->attachments, true) : [];
		$files = array_map(function ($file) {
			return [
				'preview_url' => $this->getImageUrlAttribute($file['url'], 'incident-attachments'),
			];
		}, $files);
		return [
			'id' => $this->id,
			'project_id' => $this->project_id,
			'incident_name' => $this->incident_name ?? 'N/A',
			'status' => $this->status ?? 'N/A',
			'recordable' => $this->recordable ?? 'N/A',
			'attachments' => $files,
			'incident_date' => $this->incident_date ?? 'N/A',
			'incident_time' => $this->incident_time ?? 'N/A',
			'illness_injury_type' => $this->illness_injury_type,
			'incident_location' => $this->incident_location,
			'employee_ids' => $this->employee_ids,
			'date_of_hire' => $this->date_of_hire,
			'injury_description' => $this->injury_description,
			'activity_prior' => $this->activity_prior,
			'incident_recount' => $this->incident_recount,
			'body_effect' => $this->body_effect,
			'harm_source' => $this->harm_source,
			'treated_in_er' => $this->treated_in_er,
			'hospitalized' => $this->hospitalized,
			'incident_outcome' => $this->incident_outcome,
			'days_away_from_work' => $this->days_away_from_work,
			'job_transfer_days' => $this->job_transfer_days,
			'date_of_death' => $this->date_of_death,
			'created_at' => \Carbon\Carbon::parse($this->created_at)->format('M j, Y h:i A'),
			'updated_at' => \Carbon\Carbon::parse($this->updated_at)->format('M j, Y h:i A'),
			'created_by' => $this->created_by,
			'updated_by' => $this->updated_by,
			'creator' => $this->creator,
		];
	}
	protected function getImageUrlAttribute(string $file_path, string $folderName): string
	{
		$path = $this->extractFilenameFromUrl($file_path, $folderName);
		return Storage::disk('s3')->temporaryUrl($path, now()->addMinutes(15));
	}

	protected function extractFilenameFromUrl(string $url, string $folderName): ?string
	{
		$path = parse_url($url, PHP_URL_PATH);
		if (!$path) {
			return null;
		}

		$path = ltrim($path, '/');
		return $folderName . '/' . basename($path);
	}
}
