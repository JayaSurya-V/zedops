<?php

namespace App\Http\Controllers\Api\Directory;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Services\CompanyService;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CompanyController extends Controller
{
    protected $companyService;

    public function __construct(CompanyService $companyService)
    {
        $this->companyService = $companyService;
    }

    public function store(Request $request)
    {
        try{

        $company = $this->companyService->handleAddEntity($request->all());

        return response()->json([
            'message' => $company
        ], Response::HTTP_OK);

    } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
    }


    public function getAllEntities(Request $request)
    {
        try{
            $allCompanies = $this->companyService->handleGetCompany($request);
            return response()->json([
                'data' => $allCompanies,
            ], Response::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
    }

    public function updateEntity(Request $request)
    {
        try {
            $updatedEntity = $this->companyService->handleUpdateEntity($request->all());
            return response()->json(['message' => 'updated successfully', 'data' => $updatedEntity ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function archive(Request $request)
    {
        try {
            $res = $this->companyService->handleArchiveEntity($request->all());
            return response()->json(data: ['message' =>"moved to bin successfully", "data" => $res]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], 500);
        }

    }
    public function restore(Request $request)
    {
        try {
            $res = $this->companyService->handleRestoreEntity($request->all());
            return response()->json(data: ['message' =>"restore successfully", "data" => $res]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function viewTrashedEntity(Request $request)
    {
        try {
            $res = $this->companyService->handleTrashView($request->all());
            return response()->json(data: ['message' =>"success", "data" => $res]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function deletePermanently(Request $request)
    {
        try {
            $res = $this->companyService->handleDeletePermanent($request->all());
            return response()->json(data: ['message' =>"success", "data" => $res]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
