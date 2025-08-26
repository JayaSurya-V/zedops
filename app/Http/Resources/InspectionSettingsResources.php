<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InspectionSettingsResources extends JsonResource
{
	/**
	 * Transform the resource into an array.
	 *
	 * @return array<string, mixed>
	 */
	public function toArray(Request $request): array
	{
		return [
			'id' => $this->id,
			'module_name' => $this->module_name ?? 'N/A',
			'form_fields' => $this->form_fields,
			'name' => $this->name ?? 'N/A',
			'description' => $this->description ?? 'N/A',
			'type' => str_replace('-', ' ', $this->type) ?? 'N/A',
			'attachments' => $this->attachments ?? 'N/A',
			'created_by' => $this->creator->name ?? 'N/A',
			'updated_by' => $this->updater->name ?? 'N/A',
			'enabled' => $this->enabled ?? 'N/A',
			'created_at' => \Carbon\Carbon::parse($this->created_at)->format('M j, Y h:i A'),
			'updated_at' => \Carbon\Carbon::parse($this->updated_at)->format('M j, Y h:i A'),
			'project_survey' => $this->projectSurvey,
			'inspection_template_project' => $this->inspectionTemplateProject,
		];
	}
}
