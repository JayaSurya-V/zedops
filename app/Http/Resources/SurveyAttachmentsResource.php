<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class SurveyAttachmentsResource extends JsonResource
{
	/**
	 * Transform the resource into an array.
	 *
	 * @return array<string, mixed>
	 */
	public function toArray(Request $request): array
	{
		$attachments = isset($this->attachment_file->file_path) ? $this->getImageUrlAttribute($this->attachment_file->file_path, 'survey-attachments') : null;
		return [
			'id' => $this->id,
			'question' => $this->question,
			'answer' => $this->answer,
			'description' => $this->description,
			'attachments' => $this->attachments,
			'preview_url' => $attachments,
			'file_name' => isset($this->attachment_file->file_name) ? $this->attachment_file->file_name : null,
			'created_at' => $this->created_at->diffForHumans(),
			'updated_at' => $this->updated_at->diffForHumans(),
			'creator' => isset($this->attachment_file->creator) ? $this->attachment_file->creator : null,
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
