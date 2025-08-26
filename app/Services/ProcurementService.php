<?php

namespace App\Services;

use App\Http\Resources\RequestsResource;
use App\Repository\ProcurementRepository;
use App\Repository\CorrespondenceRepository;
use Illuminate\Support\Facades\Log;

class ProcurementService
{
	protected $procurementRepository;
	protected $correspondenceRepository;
	public function __construct(
		ProcurementRepository $procurementRepository,
		CorrespondenceRepository $correspondenceRepository,
	) {
		$this->procurementRepository = $procurementRepository;
		$this->correspondenceRepository = $correspondenceRepository;
	}

	public function handleGetAllMaterialRequests($param, $type)
	{

		[$start, $end] = explode('-', $param['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		$materialRequestTypeId = $this->correspondenceRepository->getMaterialRequestTypeId();
		$requests = $this->correspondenceRepository->handleGetOpenMaterialRequests($start, $limit, $type, $materialRequestTypeId);
		$requests = RequestsResource::collection($requests);
		return $requests;
	}

	private function structureItems($dynamic_fields)
	{
		return collect(json_decode($dynamic_fields)->dynamicSectionFields)
			->where('section', 'Items')
			->flatMap(function ($section) {
				$rows = [];

				// Add main top-level fields as the first row (if exists)
				if (!empty($section->fields)) {
					$mainRow = collect($section->fields)->mapWithKeys(function ($field) {
						$value = isset($field->labels) ? implode(', ', $field->labels) : $field->value;
						return [$field->name => $value];
					})->toArray();

					$rows[] = $mainRow;
				}

				// Add children fields as individual rows
				$childrenRows = collect($section->children ?? [])->map(function ($child) {
					return collect($child->fields ?? [])->mapWithKeys(function ($field) {
						$value = isset($field->labels) ? implode(', ', $field->labels) : $field->value;
						return [$field->name => $value];
					})->toArray();
				});

				return collect($rows)->concat($childrenRows);
			})
			->values()
			->toArray();
	}

	public function handleGetMaterialRequest($id)
	{
		$materialRequest = $this->correspondenceRepository->handleGetRequestById($id);
		$materialRequest->items = $this->structureItems($materialRequest->dynamic_fields);
		return $materialRequest;
	}
}
