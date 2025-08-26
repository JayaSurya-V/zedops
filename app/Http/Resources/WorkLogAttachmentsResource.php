<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class WorkLogAttachmentsResource extends JsonResource
{
	/**
	 * Transform the resource into an array.
	 *
	 * @return array<string, mixed>
	 */
	public function toArray(Request $request): array
	{
		$files = $this->attachments ? json_decode($this->attachments, true) : [];
		$files = $this->attachments
			? collect($files)
			->map(function ($file) {
				$file['preview_url'] = $this->getImageUrlAttribute($file['file_path'], 'worklog-attachments');
				$file['created_by'] = $this->created_by;
				$file['created_at'] = $this->created_at->diffForHumans();
				return $file;
			})
			->toArray()
			: [];

		return [
			'id' => $this->id,
			'created_at' => $this->created_at,
			'updated_at' => $this->updated_at,
			'project_id' => $this->project_id,
			'daily_log_id' => $this->daily_log_id,
			'activity_name' => $this->activity_name ?? 'N/A',
			'quantity' => $this->quantity,
			'unit_id' => $this->unit_id,
			'team' => $this->team,
			'work_type' => $this->work_type,
			'attachments' => $files,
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
