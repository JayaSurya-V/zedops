<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

use App\Services\EmployeeService;

class EmployeeController extends Controller {
    protected $employeeService;

    public function __construct(EmployeeService $employeeService) {
        $this->employeeService = $employeeService;
    }

    public function allEmployees() {
        try {
            $employees = $this->employeeService->handleGetAllEmployees();
            return response()->json([
                'status' => true,
                'message' => 'All employees',
                'users' => $employees,
            ]);
        } catch (\Exception $e) {
            Log::error($e);
            return response()->json([
                'status' => false,
                'message' => $e->getMessage(),
            ]);
        }
    }
}
