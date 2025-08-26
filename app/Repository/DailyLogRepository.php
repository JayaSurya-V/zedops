<?php

namespace App\Repository;

use App\Models\DailyLog;
use App\Models\DailyLogAttachment;
use App\Models\DailyLogCondition;
use App\Services\S3Service;
use Illuminate\Support\Facades\Log;

class DailyLogRepository
{
	protected $s3Service;
	public function __construct(S3Service $s3Service)
	{
		$this->s3Service = $s3Service;
	}
	public function createOrUpdateDailyLog(DailyLog $dailyLog, array $data): DailyLog
	{
		if (!isset($data['type'], $data['value'])) {
			throw new \Exception("Invalid data format. Expected 'type' and 'value' keys.");
		}
		// Update only the specified field dynamically
		$dailyLog->update([
			$data['type'] => $data['value'],
		]);

		return $dailyLog;
	}
	public function createOrUpdateDailyLogCondition(int $dailyLogId, array $data)
	{
		if (!isset($data['type'], $data['value'])) {
			throw new \Exception("Invalid data format. Expected 'type' and 'value' keys.");
		}

		$validFields = [
			'temperature',
			'conditions',
			'weather_notes',
			'weather_delay',
			'schedule_delay',
			'weather_delay_notes',
			'schedule_delay_notes',
			'site_condition',
			'site_condition_notes',
			'users_id',
		];
		if (!in_array($data['type'], $validFields)) {
			throw new \Exception('Invalid field type. Allowed fields: ' . implode(', ', $validFields));
		}

		$dailyLogWeather = DailyLogCondition::firstOrNew(['daily_log_id' => $dailyLogId]);
		$dailyLogWeather->{$data['type']} = $data['value'];
		$dailyLogWeather->save();

		return $dailyLogWeather;
	}

	public function updatedDailyLogConditions($params, $logId)
	{
		$updateData = array_intersect_key(
			$params,
			array_flip([
				'temperature',
				'conditions',
				'weather_notes',
				'weather_delay',
				'schedule_delay',
				'weather_delay_notes',
				'schedule_delay_notes',
				'site_condition',
				'site_condition_notes',
				'site_name',
				'employee_work_notes',
				'visitor_status',
				'visitor_notes',
				'users_id',
				'other_notes',
			]),
		);

		$dailyLogCondition = DailyLogCondition::where('daily_log_id', $logId)->first();
		if (!$dailyLogCondition) {
			$dailyLogCondition = new DailyLogCondition(['daily_log_id' => $logId]);
		}

		$dailyLogCondition->fill($updateData);
		$dailyLogCondition->save();

		return $dailyLogCondition;
	}

	public function updatedDailyLog($params, $logId)
	{
		$updateData = array_intersect_key(
			$params,
			array_flip([
				'arrival_date',
				'arrival_time',
				'departure_time',
				'task_performed',
				'status',
				'weather_delay_notes',
				'approved_by',
				'approved_at',
				'submitted_at',
			]),
		);

		$dailyLog = DailyLog::where('id', $logId)->first();
		if (!$dailyLog) {
			$dailyLog = new DailyLog(['id' => $logId]);
		}

		$dailyLog->fill($updateData);
		$dailyLog->save();

		return $dailyLog;
	}

	public function getDailyLogById($id)
	{
		return DailyLog::findOrFail($id);
	}

	public function uploadDailyLogAttachments(
		$logId,
		$validatedData,
		$projectId,
		$userId = null,
		$folderType = 'WORK_LOGS',
	) {
		$attachments = [];
		if (isset($validatedData['attachments']) && !empty($validatedData['attachments'])) {
			// Prepare batch of records for insertion
			$attachmentData = [];
			foreach ($validatedData['attachments'] as $file) {
				$attachmentData[] = [
					'project_id' => $projectId,
					'daily_log_id' => $logId,
					'file_name' => $file['file_name'],
					'file_path' => $file['url'],
					'folder_type' => $folderType,
					'mime' => $file['mime'],
					'size' => $file['size'],
					'created_by' => $userId,
					'updated_by' => $userId,
					'file_exist' => $file['file_exist'] ?? false,
					'created_at' => now(),
					'updated_at' => now(),
				];
			}

			if (!empty($attachmentData)) {
				DailyLogAttachment::insert($attachmentData);
				$attachments = DailyLogAttachment::where('daily_log_id', $logId)
					->where('created_by', $userId)
					->latest()
					->take(count($attachmentData))
					->get();
			}
		}

		return $attachments;
	}

	public function getDailyLogAttachments($logId, $projectId, $folderType)
	{
		return DailyLogAttachment::where('daily_log_id', $logId)
			->where('project_id', $projectId)
			->where('folder_type', $folderType)
			->with('user:id,name')
			->get();
	}

	public function renameDailyLogAttachment($validatedData, $dailyLogId, $projectId)
	{
		return DailyLogAttachment::where('project_id', $projectId)
			->where('daily_log_id', $dailyLogId)
			->where('id', $validatedData['id'])
			->update(['file_name' => $validatedData['name']]);
	}

	public function deleteDailyLogAttachments($validatedData, $dailyLogId, $projectId)
	{
		$deletedAttachments = DailyLogAttachment::where('project_id', $projectId)
			->where('daily_log_id', $dailyLogId)
			->whereIn('id', $validatedData['ids'])
			->get();

		$deletedCount = DailyLogAttachment::where('project_id', $projectId)
			->where('daily_log_id', $dailyLogId)
			->whereIn('id', $validatedData['ids'])
			->delete();

		$this->s3Service->deleteAttachmentsBatchFromS3(
			$deletedAttachments->pluck('file_path')->toArray(),
			'daily-logs-attachments',
		);

		return $deletedCount;
	}

	public function deleteDeletedAttachments($id)
	{
		$deletedAttachments = DailyLogAttachment::where('id', $id)->first();
		if ($deletedAttachments) {
			$deletedAttachments->delete();
		}
	}

	public function getWeeklyLogDetails($dailyLogId, $projectId)
	{
		return DailyLog::where('id', $dailyLogId)
			->where('project_id', $projectId)
			->with([
				'project.projectLocation',
				'project.customer',
				'dailyLogCondition',
				'workLogs',
				'workLogs.creator',
				'deliveredMaterials.deliveredMaterialItem.material',
				'deliveredMaterials.deliveredMaterialItem.unit',
				'usedMaterials.material',
				'usedMaterials.unit',
				'materialNotes',
				'deliveredEquipments.Equipments',
				'usedEquipments.Equipments',
				'equipmentNotes',
				'issuesAndConcerns',
				'surveys.questions.attachment_file.creator',
				'user',
			])
			->first();
	}

	public function getDailyLogs($projectId)
	{
		return DailyLog::where('project_id', $projectId)->count();
	}
}
