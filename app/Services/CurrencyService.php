<?php

namespace App\Services;

use App\Repository\CurrencyRepository;
use App\Repository\ProjectRepository;

class CurrencyService {
	protected $currencyRepository;
	protected $projectRepository;
	public function __construct(CurrencyRepository $currencyRepository, ProjectRepository $projectRepository) {
		$this->currencyRepository = $currencyRepository;
		$this->projectRepository = $projectRepository;
	}
	public function handleGetAllCurrencies() {
		return $this->currencyRepository->getAllCurrencies();
	}

	public function handleAssignCurrency($request) {
		$validated = $request->validate([
			'id' => 'required',
			'project_id' => 'required|exists:projects,id',
		]);
		$project = $this->projectRepository->findProject($validated['project_id']);
		$project->currency_id = $validated['id'];
		$project->save();
		return $project;
	}
}
