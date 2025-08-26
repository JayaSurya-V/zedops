<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class S3Service
{
	public function storeAttachmentInS3($attachment, $filename, $folderName)
	{
		return Storage::disk('s3')->putFileAs($folderName, $attachment, $filename, 'public');
	}

	public function generateUniqueFilename($attachment)
	{
		return time() . '_' . Str::random(10) . '.' . $attachment->getClientOriginalExtension();
	}
	public function generateS3Url($path)
	{
		return config('app.aws_url') . '/' . config('filesystems.disks.s3.bucket') . '/' . $path;
	}

	public function extractFilenameFromUrl($url, $folderName)
	{
		// Extract the path from the URL
		$path = parse_url($url, PHP_URL_PATH);
		if (!$path) {
			return null;
		}

		// Remove any leading slash and get the last part after the last slash
		$path = ltrim($path, '/');
		return $folderName . '/' . basename($path);
	}

	public function deleteAttachmentFromS3($url, $folderName)
	{
		try {
			$path = $this->extractFilenameFromUrl($url, $folderName);
			if (!$path) {
				return false;
			}

			if (Storage::disk('s3')->exists($path)) {
				return Storage::disk('s3')->delete($path);
			}
			return false;
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return false;
		}
	}

	public function deleteAttachmentsBatchFromS3(array $filePaths, string $folderName)
	{
		if (empty($filePaths)) {
			return;
		}

		$s3Client = Storage::disk('s3');
		$s3Keys = array_map(fn($url) => $this->extractFilenameFromUrl($url, $folderName), $filePaths);

		// Delete in batches of 1000 as S3 has a limit of 1000 items to delete
		// at a time
		$chunks = array_chunk($s3Keys, 1000);
		foreach ($chunks as $chunk) {
			if (in_array(null, $chunk, true)) {
				continue;
			}
			$s3Client->delete($chunk);
		}
	}

	public function downloadFromS3($request)
	{
		try {
			$url = $request['key'] ?? '';
			$filename = $request['name'] ?? pathinfo(urldecode($url), PATHINFO_BASENAME);

			if (!$url) {
				throw new \Exception('File URL is required');
			}

			// Extract the path from the URL
			$path = parse_url($url, PHP_URL_PATH);
			if (!$path) {
				throw new \Exception('Failed to download file: Invalid URL');
			}

			// Remove any leading slash and get the last part after the last slash
			$path = ltrim($path, '/');
			$bucketAndKey = explode('/', $path, 2);
			$bucketName = $bucketAndKey[0];
			$key = $bucketAndKey[1];

			if (empty($key)) {
				throw new \Exception('Failed to download file: Key is required');
			}


			// Get the file contents using Laravel's Storage facade
			$contents = Storage::disk('s3')->get($key, [
				'bucket' => $bucketName,
			]);

			// Get the file's extension to determine content type
			$extension = pathinfo($key, PATHINFO_EXTENSION);
			$contentType = $this->getContentType($extension);

			// Set appropriate headers
			$headers = [
				'Content-Type' => $contentType,
				'Content-Disposition' => 'attachment; filename="' . $filename . '"',
			];

			return response($contents)->withHeaders($headers);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->with('error', 'Failed to download file: ' . $e->getMessage());
		}
	}

	private function getContentType($extension)
	{
		$mimeTypes = [
			'png' => 'image/png',
			'jpg' => 'image/jpeg',
			'jpeg' => 'image/jpeg',
			'pdf' => 'application/pdf',
			'doc' => 'application/msword',
			'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
			'xls' => 'application/vnd.ms-excel',
			'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'txt' => 'text/plain',
		];

		return $mimeTypes[$extension] ?? 'application/octet-stream';
	}

	public function getTemporaryUrl(string $file_path, string $folderName)
	{
		$path = $this->extractFilenameFromUrl($file_path, $folderName);
		return Storage::disk('s3')->temporaryUrl($path, now()->addMinutes(15));
	}

	public function getTemporaryBatchUrl(array $filePaths, string $folderName)
	{
		$s3Keys = array_map(fn($url) => $this->extractFilenameFromUrl($url, $folderName), $filePaths);
		// Delete in batches of 1000 as S3 has a limit of 1000 items to delete
		// at a time
		$chunks = array_chunk($s3Keys, 1000);
		$urls = [];
		foreach ($chunks as $chunk) {
			if (in_array(null, $chunk, true)) {
				continue;
			}
			$urls[] = Storage::disk('s3')->temporaryUrl($chunk[0], now()->addMinutes(15));
		}
		return $urls;
	}
}
