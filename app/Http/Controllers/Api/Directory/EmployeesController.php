<?php

namespace App\Http\Controllers\Api\Directory;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Services\EmployeeService;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EmployeesController extends Controller
{

    protected $employeeService;

    public function __construct(EmployeeService $employeeService)
    {
        $this->employeeService = $employeeService;
    }

    public function store(Request $request)
    {
        try {
            $employee = $this->employeeService->handleStoreEmployee($request->all());
            return response()->json(['message' => 'employee stored successfully.', 'employee' => $employee], Response::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request)
    {
        try {
            $employee = $this->employeeService->findEmployee($request['employeeId']);
            return response()->json([
                'data' => $employee,
            ], Response::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function list(Request $request, $id = null)
    {   
        try{
        $res = $this->employeeService->handleListEmployees($request->all(), $id);
        return response()->json(['data'=> $res]);
        } catch(\Exception $e){
            return response()->json([
                'error' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function archive(Request $request)
    {
        try {
            $res = $this->employeeService->handleArchiveEmployee($request->all());
            return response()->json(data: ['message' =>"Employee move to bin successfully", "data" => $res]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], $e->getCode());
        }

    }

    public function restore(Request $request)
    {
        try {
            $res = $this->employeeService->handleRestoreEmployee($request->all());
            return response()->json(data: ['message' =>"Employee restored successfully", "data" => $res]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], $e->getCode());
        }
    }

    public function updateProfile(Request $request, Employee $employee)
    {
        try {
            $employee = $this->employeeService->handleUpdateEmployee($employee, $request->all());
            return response()->json([
                'data' => $employee,
            ], Response::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function viewTrashedEmployees()
    {
        try {
            $res = $this->employeeService->handleViewTrashedEmployees();
            return response()->json(['message' => "success", 'data' => $res]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], $e->getCode());
        }
    }

    public function deletePermanently(Request $request)
    {
        try {
            $res = $this->employeeService->handlePermanentlyDeleteEmployees($request->all());
            return response()->json(['message' => "deleted successfully", 'data' => $res]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], $e->getCode());
        }
    }

    public function bulkUploadEmployees(Request $request)
    {
        try {
            $result = $this->employeeService->bulkUploadEmployees($request);

            return response()->json( $result);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
