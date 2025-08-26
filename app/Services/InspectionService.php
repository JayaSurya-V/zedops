<?php

namespace App\Services;

// use App\Events\NotificationsEvent;
use App\Helpers\ActivityLogger;
use App\Http\Resources\InspectionSettingsResources;
use App\Http\Resources\InspectionResources;
use App\Http\Resources\InspectionTemplateResource;
use App\Repository\InspectionRepository;
use App\Repository\DailyLogRepository;
use App\Repository\UserRepository;
use App\Repository\DynamicFormRepository;
use App\Repository\ProjectRepository;
use App\Services\S3Service;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class InspectionService
{
	protected $inspectionRepository;
	protected $userRepository;
	protected $dailyLogRepository;
	protected $s3Service;
	protected $dynamicFormRepository;
	protected $projectRepository;

	public function __construct(
		InspectionRepository $inspectionRepository,
		UserRepository $userRepository,
		DailyLogRepository $dailyLogRepository,
		S3Service $s3Service,
		DynamicFormRepository $dynamicFormRepository,
		ProjectRepository $projectRepository,
	) {
		$this->inspectionRepository = $inspectionRepository;
		$this->userRepository = $userRepository;
		$this->dailyLogRepository = $dailyLogRepository;
		$this->s3Service = $s3Service;
		$this->dynamicFormRepository = $dynamicFormRepository;
		$this->projectRepository = $projectRepository;
	}

	public function handleGetAllInspection($param)
	{
		[$start, $end] = explode('-', $param['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		$inspections = $this->inspectionRepository->getAllInspections($start, $limit, $param['project_id'] ?? null);
		return InspectionResources::collection($inspections);
	}

	public function handleStoreInspection($request)
	{
		$validatedData = $request->validate([
			'name' => 'required|string|max:255',
			'description' => 'nullable|string|max:1000',
			'inspection_type' => 'required|string|max:255',
			'dynamic_data' => 'required',
			'project_id' => 'required|integer|exists:projects,id',
			'dynamic_form_id' => 'required|integer|exists:dynamic_forms,id',
			'signature' => 'nullable|string|max:255',
			'dynamic_data.*.attachment.file' => 'nullable|file|max:2048',
		], [
			'dynamic_data.*.attachment.file.max' => 'Attachment must not be greater than 2MB.',
		]);
		foreach ($validatedData['dynamic_data'] as $key => $dynamicData) {
			if (isset($dynamicData['attachment'])) {
				$filename = $this->s3Service->generateUniqueFilename($dynamicData['attachment']['file']);
				$path = $this->s3Service->storeAttachmentInS3(
					$dynamicData['attachment']['file'],
					$filename,
					'inspection-attachments',
				);
				$attachmentUrl = $this->s3Service->generateS3Url($path);
				$validatedData['dynamic_data'][$key]['attachment'] = [
					'path' => $path,
					'filename' => $dynamicData['attachment']['file']->getClientOriginalName(),
					'url' => $attachmentUrl,
					'size' => $dynamicData['attachment']['file']->getSize(),
					'mime_type' => $dynamicData['attachment']['file']->getMimeType(),
				];
			} else {
				$validatedData['dynamic_data'][$key]['attachment'] = null;
			}
		}
		$storeInspection = $this->inspectionRepository->storeInspection($validatedData);
		ActivityLogger::log(
			module: 'inspections',
			action: 'created',
			recordId: $storeInspection->id,
			description: "Created Inspection {$storeInspection->name} for {$storeInspection->project->project_name} project on created inspection at " . \Carbon\Carbon::parse($storeInspection->created_at)->format('M j, Y'),
			changes: [
				'before' => null,
				'after'  => $storeInspection,
			]
		);
		return $storeInspection;
	}

	public function handleGetInspection($id)
	{
		$inspection = $this->inspectionRepository->getInspectionById($id);

		return [
			'id' => $inspection->id,
			'name' => $inspection->name,
			'description' => $inspection->description,
			'signature' => $inspection->signature,
			'type' => $inspection->inspection_type,
			'project_id' => $inspection->project_id,
			'created_by' => $inspection->creator->name,
			'updated_by' => $inspection->updater->name,
			'created_at' => $inspection->created_at->diffForHumans(),
			'updated_at' => $inspection->updated_at->diffForHumans(),
			'form_fields' => json_decode($inspection->dynamic_data),
		];
	}

	public function handleUpdateInspection($request, $id)
	{
		$validatedData = $request->validate([
			'project_id' => 'required|integer',
			'dynamic_data' => 'required',
			'signature' => 'nullable|string|max:255',
			'dynamic_data.*.attachment.file' => 'nullable|file|max:2048', // 2mb
		], [
			'dynamic_data.*.attachment.file.max' => 'Attachment must not be greater than 2MB.',
		]);
		// Get the existing inspection to access current attachments
		$inspection = $this->inspectionRepository->getInspectionById($id);
		$existingDynamicData = json_decode($inspection->dynamic_data, true);
		foreach ($validatedData['dynamic_data'] as $key => $dynamicData) {
			if (isset($dynamicData['attachment']) && isset($dynamicData['attachment']['file'])) {
				$existingDynamicDataItem = array_reduce(
					$existingDynamicData,
					function ($carry, $item) use ($dynamicData) {
						if ((string) $item['id'] === (string) $dynamicData['id']) {
							return $item;
						}
						return $carry;
					},
					null,
				);
				if (isset($existingDynamicDataItem['attachment'])) {
					$this->s3Service->deleteAttachmentFromS3(
						$existingDynamicDataItem['attachment']['url'],
						'inspection-attachments',
					);
				}

				$filename = $this->s3Service->generateUniqueFilename($dynamicData['attachment']['file']);
				$path = $this->s3Service->storeAttachmentInS3(
					$dynamicData['attachment']['file'],
					$filename,
					'inspection-attachments',
				);
				$attachmentUrls = [
					'path' => $path,
					'filename' => $dynamicData['attachment']['file']->getClientOriginalName(),
					'url' => $this->s3Service->generateS3Url($path),
					'size' => $dynamicData['attachment']['file']->getSize(),
					'mime_type' => $dynamicData['attachment']['file']->getMimeType(),
				];
				$validatedData['dynamic_data'][$key]['attachment'] = $attachmentUrls;
				Log::info('Removed existing from s3 and added new in s3');
			} elseif (!isset($dynamicData['attachment']) || !isset($dynamicData['attachment']['url'])) {
				$existingDynamicDataItem = array_reduce(
					$existingDynamicData,
					function ($carry, $item) use ($dynamicData) {
						if ((string) $item['id'] === (string) $dynamicData['id']) {
							return $item;
						}
						return $carry;
					},
					null,
				);
				if (isset($existingDynamicDataItem['attachment'])) {
					$this->s3Service->deleteAttachmentFromS3(
						$existingDynamicDataItem['attachment']['url'],
						'inspection-attachments',
					);
				}

				Log::info('only Removed from s3');
			}
		}

		$updatedInspection = $this->inspectionRepository->updateInspection($validatedData, $id);
		ActivityLogger::log(
			module: 'inspections',
			action: 'updated',
			recordId: $inspection->id,
			description: "Updated Inspection {$inspection->name} for {$inspection->project->project_name} project on updated inspection at " . \Carbon\Carbon::parse($inspection->created_at)->format('M j, Y'),
			changes: [
				'before' => $inspection,
				'after'  => $validatedData,
			]
		);
		return $updatedInspection;
	}

	public function handleGetInspectionByDailyLogId($dailyLogId)
	{
		$dailyLog = $this->dailyLogRepository->getDailyLogById($dailyLogId);

		$inspection = $this->inspectionRepository->getInspectionByDailyLogDate($dailyLog->arrival_date, $dailyLog->project_id);
		return InspectionResources::collection($inspection);
	}

	public function handleDeleteInspection($id)
	{
		$inspection = $this->inspectionRepository->findInspection($id);
		$dynamicData = json_decode($inspection->dynamic_data, true);
		foreach ($dynamicData as $key => $dynamicDataItem) {
			if (isset($dynamicDataItem['attachment']['url'])) {
				$this->s3Service->deleteAttachmentFromS3(
					$dynamicDataItem['attachment']['url'],
					'inspection-attachments',
				);
			}
		}
		ActivityLogger::log(
			module: 'inspections',
			action: 'deleted',
			recordId: $inspection->id,
			description: "Deleted Inspection {$inspection->name} for {$inspection->project->project_name} project on deleted inspection at " . \Carbon\Carbon::parse($inspection->created_at)->format('M j, Y'),
			changes: [
				'before' => $inspection,
				'after'  => null,
			]
		);
		$inspection->delete();
	}

	public function handleStoreInspectionTemplate($request)
	{
		$validatedData = $request->validate(
			[
				'title' => 'required|string|max:255',
				'description' => 'nullable|string|max:1000',
				'type' => 'required|string|max:255',
				'attachments' => 'nullable|array',
				'items' => 'required|array',
				'items.*.id' => 'required|integer',
				'items.*.title' => 'nullable|string|max:255',
				'items.*.details' => 'nullable|string|max:1000',
				'items.*.responseType' => 'required|string|max:255',
				'items.*.requirePhoto' => 'required|string|max:255',
			],
			[
				'items.*.id.required' => 'Custom Field id field is required.',
				'items.*.responseType.required' => 'Custom Field response type field is required.',
				'items.*.requirePhoto.required' => 'Custom Field require photo field is required.',
			],
		);
		if ($request->hasFile('attachments')) {
			$attachmentUrls = [];
			foreach ($request->file('attachments') as $attachment) {
				$filename = $this->s3Service->generateUniqueFilename($attachment);
				$path = $this->s3Service->storeAttachmentInS3(
					$attachment,
					$filename,
					'inspection-template-attachments',
				);
				$attachmentUrls[] = [
					'path' => '$path',
					'filename' => $attachment->getClientOriginalName(),
					'url' => $this->s3Service->generateS3Url($path),
					'size' => $attachment->getSize(),
					'mime_type' => $attachment->getMimeType(),
				];
			}
			$validatedData['attachments'] = json_encode($attachmentUrls);
		} else {
			$validatedData['attachments'] = null;
		}
		return $this->inspectionRepository->storeInspectionTemplate($validatedData);
	}

	public function handleGetAllInspectionTemplate($param)
	{
		[$start, $end] = explode('-', $param['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		$projectCount = $this->projectRepository->findAllProjectsCount();
		$allInspectionTemplate = $this->dynamicFormRepository->getAllFormFields('inspection_form_template', $start, $limit);
		$allInspectionTemplate = InspectionSettingsResources::collection($allInspectionTemplate);
		return [
			'allInspectionTemplate' => $allInspectionTemplate,
			'projectCount' => $projectCount,
		];
	}

	public function handleGetInspectionTemplate($id)
	{
		return $this->dynamicFormRepository->getFormFieldsById('inspection_form_template', $id);
	}

	public function handleGetInspectionFormTemplate($id, $projectId)
	{
		$formFields = $this->dynamicFormRepository->getFormFieldsById('inspection_form_template', $id);
		return $formFields = [
			'id' => null,
			'name' => $formFields->name,
			'description' => $formFields->description,
			'type' => $formFields->type,
			'project_id' => $projectId,
			'dynamic_form_id' => $formFields->id,
			'created_by' => $formFields->creator->name,
			'updated_by' => $formFields->updater->name,
			'created_at' => $formFields->created_at->diffForHumans(),
			'updated_at' => $formFields->updated_at->diffForHumans(),
			'form_fields' => json_decode($formFields->form_fields),
			'attachments' => json_decode($formFields->attachments),
		];
	}

	public function handleUpdateInspectionTemplate($request, $id)
	{
		$validatedData = $request->validate([
			'title' => 'nullable|string|max:255',
			'description' => 'nullable|string|max:1000',
			'type' => 'required|string|max:255',
			'attachments' => 'nullable|array',
			'attachments.*' => 'file|mimes:jpg,jpeg,png,pdf|max:2048',
			'items' => 'required|array',
			'items.*.id' => 'required|integer',
			'items.*.title' => 'nullable|string|max:255',
			'items.*.details' => 'nullable|string|max:1000',
			'items.*.responseType' => 'required|string|max:255',
			'items.*.requirePhoto' => 'required|string|max:255',
			'existingAttachments' => 'nullable|json',
		], [
			'items.*.id.required' => 'Custom Field id field is required.',
			'items.*.responseType.required' => 'Custom Field response type field is required.',
			'items.*.requirePhoto.required' => 'Custom Field require photo field is required.',
		]);
		$inspectionTemplate = $this->dynamicFormRepository->getFormFieldsById('inspection_form_template', $id);

		$currentAttachments = [];
		if ($inspectionTemplate->attachments) {
			try {
				$currentAttachments = json_decode($inspectionTemplate->attachments, true);
			} catch (\Exception $e) {
				// If it's not valid JSON, treat it as a single attachment string
				$currentAttachments = [];
			}
		}

		$attachmentUrls = [];
		$existingAttachments = [];
		if ($request->has('existingAttachments')) {
			$existingAttachments = json_decode($request->existingAttachments, true);
			$attachmentUrls = $existingAttachments;
		}
		$removedAttachments = array_udiff($currentAttachments, $existingAttachments, function ($a, $b) {
			return $a['url'] <=> $b['url'];
		});

		foreach ($removedAttachments as $removedAttachment) {
			$this->s3Service->deleteAttachmentFromS3($removedAttachment['url'], 'inspection-template-attachments');
		}
		if ($request->hasFile('attachments')) {
			foreach ($request->file('attachments') as $attachment) {
				$filename = $this->s3Service->generateUniqueFilename($attachment);
				$path = $this->s3Service->storeAttachmentInS3(
					$attachment,
					$filename,
					'inspection-template-attachments',
				);
				$attachmentUrls[] = [
					'path' => $path,
					'filename' => $attachment->getClientOriginalName(),
					'url' => $this->s3Service->generateS3Url($path),
					'size' => $attachment->getSize(),
					'mime_type' => $attachment->getMimeType(),
				];
			}
		}
		$validatedData['attachments'] = json_encode($attachmentUrls);
		$updatedFormData = [
			'name' => $validatedData['title'],
			'description' => $validatedData['description'],
			'type' => $validatedData['type'],
			'attachments' => $validatedData['attachments'],
			'form_fields' => json_encode($validatedData['items']),
			'update_by' => Auth::id(),
			'updated_at' => now(),
		];
		return $this->dynamicFormRepository->updateForm($id, $updatedFormData);
	}

	public function handleAssignProject($request)
	{
		$validated = $request->validate([
			'selectedProject' => 'nullable|array',
			'selectedTemplateId' => 'required|exists:dynamic_forms,id',
		]);
		$validated['created_by'] = Auth::id();
		return $this->inspectionRepository->assignProject($validated);
	}

	public function handleDeleteInspectionTemplate($id)
	{
		return $this->dynamicFormRepository->deleteFormFieldsById('inspection_form_template', $id);
	}

	public function handleGetProjectInspectionTemplate($projectId)
	{
		$inspectionTemplate = $this->inspectionRepository->getProjectInspectionTemplate($projectId);
		$inspectionTemplate = InspectionTemplateResource::collection($inspectionTemplate);
		return $inspectionTemplate;
	}

	public function handleEnableInspectionTemplate($request, $id)
	{
		return $this->dynamicFormRepository->updateForm($id, ['enabled' => $request->enabled]);
	}
}
