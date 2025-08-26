<?php

namespace App\Services;

use App\Models\Branch;
use App\Models\Company;
use App\Models\Contractor;
use App\Models\Vendor;
use App\Repository\CompanyRepository;
use App\Validation\CompanyValidation;

class CompanyService
{
	protected $companyRepository;
	protected $companyValidation;

	public function __construct(CompanyRepository $companyRepository, CompanyValidation $companyValidation)
	{
		$this->companyRepository = $companyRepository;
		$this->companyValidation = $companyValidation;
	}

	public function handleAddEntity(array $data)
	{
		switch ($data['type']) {
			case 'vendors':
				$model = new Vendor();
				$this->companyValidation->validateEntityData($data, 'vendors');
				$this->companyRepository->createEntity($data, $model);
				return 'vendor created successfully';
			case 'contractors':
				$model = new Contractor();
				$this->companyValidation->validateEntityData($data, 'contractors');

				$this->companyRepository->createEntity($data, $model);
				return 'contractor created successfully';
			case 'internal':
				$model = new Company();
				$this->companyValidation->validateCompanyData($data, 'companies');
				$this->companyRepository->createCompany($data, $model);
				return 'internal created successfully';
			case 'branch':
				$model = new Branch();
				$this->companyValidation->validateCompanyData($data, 'branches');
				$this->companyRepository->createCompany($data, $model);
				return 'branch created successfully';
			default:
				throw new \InvalidArgumentException('Invalid entity type provided');
		}
	}

	public function handleGetCompany($request)
	{
		[$start, $end] = explode('-', $request['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;

		$type = $request['type'];

		if ($type === 'vendor') {
			return Vendor::with('entityMaterialCategories')->offset($start)->limit($limit)->orderBy('created_at', 'desc')->get();
		} elseif ($type === 'contractor') {
			$model = new Contractor();
		} elseif ($type === 'branch') {
			$model = new Branch();
		} elseif ($type === 'internal') {
			$model = new Company();
		} else {
			abort(422, 'invalid type');
		}

		return $this->companyRepository->fetchCompanyWithOffset($start, $limit, $model);
	}

	public function handleGetVendor($request)
	{
		[$start, $end] = $request['limit'] ? explode('-', $request['limit']) : ['0', '10'];

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;

		return $this->companyRepository->fetchVendor($start, $limit, $request);
	}

	public function handleGetCompanyById($id, $employmentType)
	{
		return $this->companyRepository->findCompany($id, $employmentType);
	}

	public function handleUpdateEntity($data)
	{
		switch ($data['type']) {
			case 'vendor':
				$model = new Vendor();
				$this->companyValidation->validateEntityUpdateData($data);
				$this->companyRepository->findAndUpdateEntity($data, $model);
				return 'vendor updated successfully';
			case 'contractor':
				$model = new Contractor();
				$this->companyValidation->validateEntityUpdateData($data);
				$this->companyRepository->findAndUpdateEntity($data, $model);
				return 'contractor updated successfully';
			case 'internal':
				$model = new Company();
				$this->companyValidation->validateCompanyData($data, null);
				$this->companyRepository->updateCompany($data, $model);
				return 'internal updated successfully';
			case 'branch':
				$model = new Branch();
				$this->companyValidation->validateCompanyData($data, null);
				$this->companyRepository->updateCompany($data, $model);
				return 'branch updated successfully';
			default:
				throw new \InvalidArgumentException('Invalid entity type provided');
		}
	}

	public function handleArchiveEntity($request)
	{
		switch ($request['type']) {
			case 'vendor':
				$model = new Vendor();
				return $this->companyRepository->archiveData($model, $request['ids']);
			case 'contractor':
				$model = new Contractor();
				return $this->companyRepository->archiveData($model, $request['ids']);
			case 'internal':
				$model = new Company();
				return $this->companyRepository->archiveData($model, $request['ids']);
			default:
				throw new \InvalidArgumentException('Invalid entity type provided');
		}
	}

	public function handleForceDeleteEntity($request)
	{
		switch ($request['type']) {
			case 'vendor':
				$model = new Vendor();
				return $this->companyRepository->forceDeleteData($model, $request['ids']);
			case 'contractor':
				$model = new Contractor();
				return $this->companyRepository->forceDeleteData($model, $request['ids']);
			case 'internal':
				$model = new Company();
				return $this->companyRepository->forceDeleteData($model, $request['ids']);
			default:
				throw new \InvalidArgumentException('Invalid entity type provided');
		}
	}

	public function handleRestoreEntity($request)
	{
		switch ($request['type']) {
			case 'vendor':
				$model = new Vendor();
				return $this->companyRepository->restoreData($model, $request['ids']);
			case 'contractor':
				$model = new Contractor();
				return $this->companyRepository->restoreData($model, $request['ids']);
			case 'internal':
				$model = new Company();
				return $this->companyRepository->restoreData($model, $request['ids']);
			default:
				throw new \InvalidArgumentException('Invalid entity type provided');
		}
	}

	public function handleTrashView($request)
	{
		switch ($request['type']) {
			case 'vendor':
				$model = new Vendor();
				return $this->companyRepository->viewData($model);
			case 'contractor':
				$model = new Contractor();
				return $this->companyRepository->viewData($model);
			case 'internal':
				$model = new Company();
				return $this->companyRepository->viewData($model);
			default:
				throw new \InvalidArgumentException('Invalid entity type provided');
		}
	}

	public function handleDeletePermanent($request)
	{
		switch ($request['type']) {
			case 'vendor':
				$model = new Vendor();
				return $this->companyRepository->deleteData($model, $request['ids']);
			case 'contractor':
				$model = new Contractor();
				return $this->companyRepository->deleteData($model, $request['ids']);
			case 'internal':
				$model = new Company();
				return $this->companyRepository->deleteData($model, $request['ids']);
			default:
				throw new \InvalidArgumentException('Invalid entity type provided');
		}
	}
}
