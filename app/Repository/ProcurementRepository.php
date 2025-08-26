<?php

namespace App\Repository;

class ProcurementRepository
{
	public function handleGetAllMaterialRequests()
	{

$requests = $this->correspondenceRepository->handleGetOpenMaterialRequests();

return $requests;
}
}

