<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\ReportGenerateService;
use Illuminate\Support\Facades\Log;
use Dompdf\Options;
use Dompdf\Dompdf;

class ReportGenerateController extends Controller
{
	protected $reportGenerateService;

	public function __construct(ReportGenerateService $reportGenerateService)
	{
		$this->reportGenerateService = $reportGenerateService;
	}

	public function generate(Request $request)
	{
		try {
			$dailyLog = $this->reportGenerateService->generate($request);
			if (!$dailyLog) {
				throw new \Exception('Project not found');
			}
			$html = view('report.daily_log_blade_report', ['dailyLog' => $dailyLog])->render();

			// Create DomPDF instance
			$options = new Options();
			$options->set('isRemoteEnabled', true);
			$dompdf = new Dompdf($options);

			$dompdf->loadHtml($html);
			$dompdf->setPaper('A4', 'portrait');
			$dompdf->render();

			return response($dompdf->output(), 200)
				->header('Content-Type', 'application/pdf')
				->header('Content-Disposition', 'inline; filename="daily_log_report.pdf"');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			throw $e;
		}
	}

	public function generateInspectionReport($id)
	{
		try {
			$inspection = $this->reportGenerateService->generateInspectionReport($id);
			if (!$inspection) {
				throw new \Exception('Inspection not found');
			}
			$html = view('report.inspection_blade_report', ['inspection' => $inspection])->render();

			// Create DomPDF instance
			$options = new Options();
			$options->set('isRemoteEnabled', true);
			$dompdf = new Dompdf($options);

			$dompdf->loadHtml($html);
			$dompdf->setPaper('A4', 'portrait');
			$dompdf->render();

			return response($dompdf->output(), 200)
				->header('Content-Type', 'application/pdf')
				->header('Content-Disposition', 'inline; filename="inspection_report.pdf"');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'status' => 'error',
				'message' => $e->getMessage(),
			]);
		}
	}

	public function generateIncidentReport($id)
	{
		try {
			$incident = $this->reportGenerateService->generateIncidentReport($id);
			if (!$incident) {
				throw new \Exception('Incident not found');
			}
			$html = view('report.incident_blade_report', ['incident' => $incident])->render();

			// Create DomPDF instance
			$options = new Options();
			$options->set('isRemoteEnabled', true);
			$dompdf = new Dompdf($options);

			$dompdf->loadHtml($html);
			$dompdf->setPaper('A4', 'portrait');
			$dompdf->render();

			return response($dompdf->output(), 200)
				->header('Content-Type', 'application/pdf')
				->header('Content-Disposition', 'inline; filename="incident_report.pdf"');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'status' => 'error',
				'message' => $e->getMessage(),
			]);
		}
	}
}
