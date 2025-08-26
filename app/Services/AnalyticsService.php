<?php

namespace App\Services;

use App\Repository\EmployeeRepository;
use App\Repository\CompanyRepository;
use App\Repository\CustomerRepository;
use App\Repository\UserRepository;
use App\Repository\ProjectRepository;
use App\Repository\IncidentRepository;
use App\Repository\IssueAndConcernRepository;
use App\Repository\TimeCardRepository;
use App\Repository\WorkLogRepository;
use App\Repository\DailyLogRepository;
use App\Repository\ActivityRepository;

class AnalyticsService
{
	private $userRepository;
	private $employeeRepository;
	private $companyRepository;
	private $customerRepository;
	private $projectRepository;
	private $incidentRepository;
	private $issueAndConcernRepository;
	private $timeCardRepository;
	private $workLogRepository;
	private $dailyLogRepository;
	private $activityRepository;
	public function __construct(
		UserRepository $userRepository,
		EmployeeRepository $employeeRepository,
		CompanyRepository $companyRepository,
		CustomerRepository $customerRepository,
		ProjectRepository $projectRepository,
		IncidentRepository $incidentRepository,
		IssueAndConcernRepository $issueAndConcernRepository,
		TimeCardRepository $timeCardRepository,
		WorkLogRepository $workLogRepository,
		DailyLogRepository $dailyLogRepository,
		ActivityRepository $activityRepository,
	) {
		$this->userRepository = $userRepository;
		$this->employeeRepository = $employeeRepository;
		$this->companyRepository = $companyRepository;
		$this->customerRepository = $customerRepository;
		$this->projectRepository = $projectRepository;
		$this->incidentRepository = $incidentRepository;
		$this->issueAndConcernRepository = $issueAndConcernRepository;
		$this->timeCardRepository = $timeCardRepository;
		$this->workLogRepository = $workLogRepository;
		$this->dailyLogRepository = $dailyLogRepository;
		$this->activityRepository = $activityRepository;
	}
	public function handleDirectoryAnalytics()
	{
		$users = $this->userRepository->findAllUsersCount();
		$employees = $this->employeeRepository->getAllEmployeesCount();
		$contractors = $this->companyRepository->getAllContractorCompanyCount();
		$vendors = $this->companyRepository->getAllVendorCompanyCount();
		$customers = $this->customerRepository->getAllCustomerCount();
		return [
			[
				'name' => 'Total Users',
				'value' => $users,
				'icon' => 'UserCircle',
			],
			[
				'name' => 'Total Employees',
				'value' => $employees,
				'icon' => 'Users',
			],
			[
				'name' => 'Contractors',
				'value' => $contractors['contractorCount'],
				'icon' => 'Briefcase',
				// 'unit' => 'contractors with ' . $contractors['contractorEmployeeCount'] . ' employees',
			],
			[
				'name' => 'Vendors',
				'value' => $vendors['vendorCount'],
				'icon' => 'Building2',
				// 'unit' => 'vendors with ' . $vendors['vendorEmployeeCount'] . ' employees',
			],
			[
				'name' => 'Clients',
				'value' => $customers,
				'icon' => 'UserRound',
			],
		];
	}

	public function getDashboardAnalytics()
	{
		$users = $this->userRepository->findAllUsersCount();
		$projects = $this->projectRepository->findAllProjectsCount();
		$incidents = $this->incidentRepository->findAllIncidentsCount();
		$issueAndConcerns = $this->issueAndConcernRepository->findAllIssueAndConcern();
		$projectStatusAnalytics = $this->projectRepository->findAllProjectStatus();
		return [
			'total_users' => $users,
			'total_projects' => $projects,
			'total_incidents' => $incidents,
			'total_issue_and_concerns' => $issueAndConcerns,
			'project_status' => $projectStatusAnalytics,
		];
	}

	public function findAllProjectStatus($projectId = null)
	{
		$projects = !$projectId ? $this->projectRepository->findAllProjectsCount() : [];
		$totalUsers = $this->projectRepository->findAllProjectUserCount($projectId);
		$incidents = $this->incidentRepository->findAllIncidentsCount($projectId);
		$issueAndConcerns = $this->issueAndConcernRepository->findAllIssueAndConcern($projectId);
		$uniqueUsers = $totalUsers->unique()->count();
		$hoursWorked = abs($this->timeCardRepository->getAllWorkingHours($projectId));
		$siteTeam = $projectId ? $this->projectRepository->findRecentTeamMembers($projectId) : [];
		$workLogs = $projectId ? $this->workLogRepository->getRecentWorkLogs($projectId) : [];
		$totalDailyLogs = $projectId ? $this->dailyLogRepository->getDailyLogs($projectId) : [];
		return [
			'total_projects' => $projects,
			'total_users' => $uniqueUsers,
			'total_incidents' => $incidents,
			'total_issue_and_concerns' => $issueAndConcerns,
			'total_hours_worked' => $hoursWorked,
			'site_team' => $siteTeam,
			'work_logs' => $workLogs,
			'total_daily_logs' => $totalDailyLogs,
		];
	}

	public function handleActivityAnalytics($start, $end)
	{
		$activities = $this->activityRepository->getRecentActivities($start, $end);
		return $activities;
	}
}
