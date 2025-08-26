<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1.0" />
	<title>Incident Report</title>
	<style>
		body {
			font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;

			margin: 0;
			color: #333;
		}

		.container {
			background: #fff;
			padding: 30px 40px;
			border-radius: 8px;
			max-width: 100%;
			margin: auto;
			box-shadow: 0 4px 10px rgba(0, 0, 0, 0.06);
		}

		h1 {
			text-align: center;
			font-size: 28px;
			margin-bottom: 30px;
			color: #222;
		}

		.section {
			margin-bottom: 30px;
			page-break-inside: avoid;
		}

		.section-title {
			font-weight: bold;
			font-size: 18px;
			margin-bottom: 10px;
			color: #444;
			border-bottom: 2px solid #e0e0e0;
			padding-bottom: 5px;
		}

		table {
			width: 100%;
			border-collapse: collapse;
		}

		th, td {
			border: 1px solid #ddd;
			padding: 10px 12px;
			vertical-align: top;
		}

		th {
			background: #f0f0f0;
			text-align: left;
			width: 25%;
		}

		td a {
			color: #0066cc;
			text-decoration: none;
		}

		td a:hover {
			text-decoration: underline;
		}

		.footer {
			text-align: center;
			margin-top: 50px;
			font-size: 0.85rem;
			color: #999;
		}

		.signature-box {
			margin-top: 60px;
			text-align: right;
		}

		.signature {
			display: inline-block;
			border-top: 1px solid #000;
			padding-top: 5px;
			font-size: 14px;
			color: #444;
		}
	</style>
</head>
<body>

<div class="container">
	<h1>Incident Report</h1>

	<!-- Project Details -->
	<div class="section">
		<div class="section-title">Project Details</div>
		<table>
			<tr>
				<th>Project Name</th>
				<td>{{ $incident['project']['project_name'] ?? 'N/A' }}</td>
				<th>Project ID</th>
				<td>{{ $incident['project']['project_id'] ?? 'N/A' }}</td>
			</tr>
			<tr>
				<th>Report Created Date</th>
				<td>{{$incident['incident']['created_at'] ?? 'N/A'}}</td>
				<th>Site Location</th>
				<td>N/A</td>
			</tr>
			<tr>
				<th>Site Manager</th>
				<td>N/A</td>
				<th>Project Manager</th>
				<td>N/A</td>
			</tr>
		</table>
	</div>

	<!-- Incident Case Info -->
	<div class="section">
		<div class="section-title">Incident Case Info</div>
		<table >
			<tr>
				<th>Incident Name</th>
				<td>{{$incident['incident']['incident_name'] ?? 'N/A'}}</td>
				<th>Status</th>
				<td>{{$incident['incident']['status'] ?? 'N/A'}}</td>
			</tr>
			<tr>
				<th>Recordable</th>
				<td>{{$incident['incident']['recordable'] ?? 'N/A'}}</td>
				<th>Time of Incident</th>
				<td>{{$incident['incident']['incident_time'] ?? 'N/A'}}</td>
			</tr>
			<tr>
				<th>Date of Incident</th>
				<td>{{$incident['incident']['incident_date'] ?? 'N/A'}}</td>
				<th>Incident Location</th>
				<td>{{$incident['incident']['incident_location'] ?? 'N/A'}}</td>
			</tr>
			<tr>
				<th>Illness/Injury Type</th>
				<td>{{$incident['incident']['illness_injury_type'] ?? 'N/A'}}</td>
				<th></th>
				<td></td>
			</tr>
		</table>
	</div>

	<!-- Employee Info -->
	<div class="section">
		<div class="section-title">Incident Employee Info</div>
		<table>
			<tr>
				<th>Employee Name</th>
				@if(isset($incident['incident']['employee_ids']) && count($incident['incident']['employee_ids']) > 0)
				@foreach($incident['incident']['employee_ids'] as $employee)
				<td>{{$employee['name'] ?? 'N/A'}}, </td>
				@endforeach
				@else
				<td>N/A</td>
				@endif
				<th>Date of Hire</th>
				<td>{{$incident['incident']['date_of_hire'] ?? 'N/A'}}</td>
			</tr>
		</table>
	</div>

	<!-- Investigation Info -->
	<div class="section">
		<div class="section-title">Incident Investigation</div>
		<table>
			<tr>
				<th>Description of Injury</th>
				<td colspan="3">{{$incident['incident']['injury_description'] ?? 'N/A'}}</td>
			</tr>
			<tr>
				<th>Activity Prior to Incident</th>
				<td colspan="3">{{$incident['incident']['activity_prior'] ?? 'N/A'}}</td>
			</tr>
			<tr>
				<th>Recount of Incident</th>
				<td colspan="3">{{$incident['incident']['incident_recount'] ?? 'N/A'}}</td>
			</tr>
			<tr>
				<th>Effect on Body</th>
				<td colspan="3">{{$incident['incident']['body_effect'] ?? 'N/A'}}</td>
			</tr>
			<tr>
				<th>Source of Harm</th>
				<td colspan="3">{{$incident['incident']['harm_source'] ?? 'N/A'}}</td>
			</tr>
		</table>
	</div>

	<!-- Outcome -->
	<div class="section">
		<div class="section-title">Incident Outcome</div>
		<table>
			<tr>
				<th>Treated in Emergency Room?</th>
				<td>{{$incident['incident']['treated_in_er'] ? 'Yes' : 'No'}}</td>
				<th>Hospitalized as In-Patient?</th>
				<td>{{$incident['incident']['hospitalized'] ? 'Yes' : 'No'}}</td>
			</tr>
			<tr>
				<th>Days Away from Work</th>
				<td>{{$incident['incident']['days_away_from_work'] ?? 'N/A'}}</td>
				<th>Days on Job Transfer/Restriction</th>
				<td>{{$incident['incident']['job_transfer_days'] ?? 'N/A'}}</td>
			</tr>
			<tr>
				<th>Date of Death</th>
				<td colspan="3">{{$incident['incident']['date_of_death'] ?? 'N/A'}}</td>
			</tr>
		</table>
	</div>
	@if(isset($incident['incident']['attachments']) && is_array($incident['incident']['attachments']))
		<table width="100%" border="0" cellspacing="0" cellpadding="6" style="margin-top: 40px; border-collapse: collapse;">
			<tr>
				<td>
					<h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-top: 40px; margin-bottom: 10px;">Incident Attachments</h4>
					@if(count($incident['incident']['attachments']) > 0)
					<table width="100%" border="0" cellspacing="0" cellpadding="0" style="border-collapse: collapse;">
						<tr>
							@php
								$counter = 0;
							@endphp
							@foreach($incident['incident']['attachments'] as $file)
								@php
									$counter++;
								@endphp

										@if($counter % 2 == 1)
											</tr><tr>
										@endif

										<td width="50%" valign="top" style="padding-right: 10px;">
											@if(!empty($file['url']))
												<img src="{{ $file['url'] }}" style="width: 100%; height: auto; max-width: 400px; max-height: 400px;" alt="Attachment">
											@else
												No Image
											@endif
											<p style="margin-top: 5px;"><strong>File Name:</strong> {{ $file['filename'] ?? '' }}</p>
										</td>
									@endforeach
						</tr>
					</table>
				@else
					<p style="color: #999; margin-top: 10px; text-align: center;">No incident attachments available</p>
				@endif
				</td>
			</tr>
		</table>
		@endif

	<!-- Signature -->
	<div class="signature-box">
		<div ><div>{{ $incident['incident']['signature'] ?? '' }}</div><div class="signature">Signature</div></div>
	</div>

	<div class="footer">
		Report generated on {{$incident['incident']['created_at'] ?? 'N/A'}}
	</div>
</div>

</body>
</html>
