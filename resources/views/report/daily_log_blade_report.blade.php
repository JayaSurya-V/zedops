<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Daily Construction Report</title>
    <style>
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 12px;
            margin: 20px;
            color: #333;
        }


        h1 {
            font-size: 20px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #000;
            margin-bottom: 20px;
        }

        h4 {
            font-size: 14px;
            font-weight: bold;
            text-transform: uppercase;
            color: #000;
            margin: 10px 0;
        }

        .section {
            width: 100%;
            display: flex;
            justify-content: space-between;
        }

        .left, .right {
            width: 48%;
        }

        p {
            margin: 5px 0;
        }

        .label {
            color: #666;
        }

        .value {
            font-weight: bold;
            color: #000;
        }

        .text-right {
            text-align: right;
        }
    </style>
</head>
<body>
    <div class="">
        <h1 style="font-size: 24px; font-weight: 800; text-transform: uppercase; color: #1f2937; letter-spacing: 0.05em;">
			Daily Construction Report
		</h1>

		<table width="100%" border="1" cellspacing="0" cellpadding="6" style="margin-top: 40px; border-collapse: collapse;">
			<thead style="background-color: #f0f0f0;">
			<tr>
				<th>Project Details</th>
				<th>Report Details</th>
			</tr>
			</thead>
			<tbody>
			<tr>
				<td>
					<p style="color: #4b5563; margin-top: 0.25rem;">
						Project Name&nbsp; : &nbsp;<span style="font-weight: 600;">{{ $dailyLog['projectDetails']['projectName'] ?? 'N/A' }}</span>
					</p>
					<p style="color: #4b5563; margin-top: 0.25rem;">
						Type&nbsp; : &nbsp;<span style="font-weight: 600;">{{ $dailyLog['projectDetails']['type'] ?? 'N/A' }}</span>
					</p>
					<p style="color: #4b5563; margin-top: 0.25rem;">
						Customer Name&nbsp; : &nbsp;<span style="font-weight: 600;">{{ $dailyLog['projectDetails']['customerName'] ?? 'N/A' }}</span>
					</p>
				</td>
				<td>
					@if(isset($dailyLog['reportDetails']))
					<p style="color: #4b5563; margin-top: 0.25rem;">
						Report No&nbsp; : &nbsp;<span style="font-weight: 600;">{{ $dailyLog['reportDetails']['reportNo'] ?? 'N/A' }}</span>
					</p>
					@endif

					@if(isset($dailyLog['projectDetails']))
					<p style="color: #4b5563; margin-top: 0.25rem;">
						Created Date&nbsp; : &nbsp;<span style="font-weight: 600;">{{ $dailyLog['projectDetails']['createdDate'] ?? 'N/A' }}</span>
					</p>
					<p style="color: #4b5563; margin-top: 0.25rem;">
						Created Time&nbsp; : &nbsp;<span style="font-weight: 600;">{{ $dailyLog['projectDetails']['createdTime'] ?? 'N/A' }}</span>
					</p>
					<p style="color: #4b5563; margin-top: 0.25rem;">
						Created By&nbsp; : &nbsp;<span style="font-weight: 600;">{{ $dailyLog['projectDetails']['createdBy'] ?? 'N/A' }}</span>
					</p>
					@endif
				</td>
			</tr>
			</tbody>
		</table>

    </div>

{{-- General Details --}}
	@if(isset($dailyLog['generalDetails']))
	<section style="margin-top: 40px;">
		<h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-bottom: 10px;">General Details</h4>

		{{-- Arrival Log --}}
		<table width="100%" border="1" cellspacing="0" cellpadding="6" style="margin-bottom: 20px; border-collapse: collapse;">
			<thead style="background-color: #f0f0f0;">
			<tr>
				<th>Arrival Date</th>
				<th>Arrival Time</th>
				<th>Task Performed</th>
				<th>Departure</th>
			</tr>
			</thead>
			<tbody>
			<tr>
				<td>{{ $dailyLog['generalDetails']['arrivalLog']['arrivalDate'] }}</td>
				<td>{{ $dailyLog['generalDetails']['arrivalLog']['arrivalTime'] }}</td>
				<td>{{ $dailyLog['generalDetails']['arrivalLog']['taskPerformed'] }}</td>
				<td>{{ $dailyLog['generalDetails']['arrivalLog']['departure'] }}</td>
			</tr>
			</tbody>
		</table>

		{{-- Weather --}}
		<table width="100%" border="1" cellspacing="0" cellpadding="6" style="margin-bottom: 20px; border-collapse: collapse;">
			<thead style="background-color: #f0f0f0;">
			<tr>
				<th>Temperature</th>
				<th>Condition</th>
				<th>Notes</th>
			</tr>
			</thead>
			<tbody>
			<tr>
				<td>{{ $dailyLog['generalDetails']['weather']['temperature'] }}</td>
				<td>{{ $dailyLog['generalDetails']['weather']['condition'] }}</td>
				<td>{{ $dailyLog['generalDetails']['weather']['notes'] }}</td>
			</tr>
			</tbody>
		</table>

		{{-- Job Site --}}
		{{-- <table width="100%" border="1" cellspacing="0" cellpadding="6" style="margin-bottom: 20px; border-collapse: collapse;">
			<thead style="background-color: #f0f0f0;">
			<tr>
				<th>Job Site Name</th>
				<th>Site Condition</th>
				<th>Notes</th>
			</tr>
			</thead>
			<tbody>
			<tr>
				<td>{{ $dailyLog['generalDetails']['jobSite']['siteName'] }}</td>
				<td>{{ $dailyLog['generalDetails']['jobSite']['siteCondition'] }}</td>
				<td>{{ $dailyLog['generalDetails']['jobSite']['notes'] }}</td>
			</tr>
			</tbody>
		</table> --}}

		{{-- Delays --}}
		<table width="100%" border="1" cellspacing="0" cellpadding="6" style="margin-bottom: 20px; border-collapse: collapse;">
			<thead style="background-color: #f0f0f0;">
			<tr>
				<th>Weather Delay</th>
				<th>Schedule Delay</th>
			</tr>
			</thead>
			<tbody>
			<tr>
				<td>{{ $dailyLog['generalDetails']['delays']['weatherDelay'] }}</td>
				<td>{{ $dailyLog['generalDetails']['delays']['scheduleDelay'] }}</td>
			</tr>
			</tbody>
		</table>
	</section>
	@endif




    <!--    WORK LOG DETAILS    -->
	@if(isset($dailyLog['workLogDetails']) && is_array($dailyLog['workLogDetails']))
	<section style="margin-top: 40px; page-break-inside: avoid;">
		<h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-bottom: 10px;">Work Log Details</h4>

		{{-- Work Log Table --}}
		<table width="100%" border="1" cellspacing="0" cellpadding="6" style="border-collapse: collapse; margin-bottom: 20px;">
			<thead style="background-color: #f0f0f0;">
				<tr>
					<th>S/No</th>
					<th>Activity</th>
					<th>Qty</th>
					<th>Unit</th>
					<th>Team</th>
					<th>Work Type</th>
					<th>Creator</th>
					<th>Created At</th>
				</tr>
			</thead>
			<tbody>
				@if(isset($dailyLog['workLogDetails']) && is_array($dailyLog['workLogDetails']) && count($dailyLog['workLogDetails']) > 0)
				@foreach($dailyLog['workLogDetails'] as $workLog)
				<tr>
					<td>{{ $loop->iteration }}</td>
					@if(isset($workLog['activity']))
					<td>{{ $workLog['activity']}}</td>
					@else
					<td>-</td>
					@endif
					@if(isset($workLog['qty']))
					<td>{{ $workLog['qty'] }}</td>
					@else
					<td>-</td>
					@endif
					@if(isset($workLog['unit']))
					<td>{{ $workLog['unit'] }}</td>
					@endif
					@if(isset($workLog['team']))
						<td>
							@foreach($workLog['team'] as $team)
								{{ $team['first_name'] ?? '' }} {{ $team['last_name'] ?? '' }},
							@endforeach
						</td>
					@endif
					@if(isset($workLog['workType']))
					<td>{{ $workLog['workType'] ?? '-' }}</td>
					@endif
					<td>{{ $workLog['creator'] ?? '-' }}</td>
					<td>{{ $workLog['createdAt'] ?? '-' }}</td>
				</tr>
				@endforeach
				@else
				<tr>
					<td colspan="8" style="color: #999; margin-top: 10px; text-align: center;">No work log details available</td>
				</tr>
				@endif
			</tbody>
		</table>

		{{-- Work Log Attachments --}}

		@if(isset($dailyLog['workLogAttachments']) && is_array($dailyLog['workLogAttachments']))
		<table width="100%" border="0" cellspacing="0" cellpadding="6" style="margin-top: 40px; border-collapse: collapse;">
			<tr>
				<td>
					<h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-top: 40px; margin-bottom: 10px;">Work Log Attachments</h4>
					@if(count($dailyLog['workLogAttachments']) > 0)
					@php
						$attachments = json_decode(json_encode($dailyLog['workLogAttachments']), true);
					@endphp
					<table width="100%" border="0" cellspacing="0" cellpadding="0" style="border-collapse: collapse;">
						<tr>
							@php
								$counter = 0;
							@endphp
							@foreach($attachments as $attachment)
								@if(isset($attachment['attachments']) && is_array($attachment['attachments']) && count($attachment['attachments']) > 0)
									@foreach($attachment['attachments'] as $file)
										@php
											$counter++;
										@endphp

										@if($counter % 3 == 1)
											</tr><tr>
										@endif

										<td width="33%" valign="top" style="padding-right: 10px;">
											@if(!empty($file['preview_url']))
												<img src="{{ $file['preview_url'] }}" style="width: 100%; height: auto; max-width: 400px; max-height: 400px;" alt="Attachment">
											@else
												No Image
											@endif
											<p style="margin-top: 5px;"><strong>File Name:</strong> {{ $file['file_name'] ?? '' }}</p>
											<p style="margin-top: 5px;"><strong>Created by:</strong> {{ $attachment['creator']['name'] ?? '' }}</p>
											<p style="margin-top: 5px;"><strong>Created at:</strong> {{ $file['created_at'] ?? '' }}</p>
										</td>
									@endforeach
								@endif
							@endforeach
						</tr>
					</table>
				@else
					<p style="color: #999; margin-top: 10px; text-align: center;">No work log attachments available</p>
				@endif
				</td>
			</tr>
		</table>
		@endif
	</section>
	@endif



    <!--    PEOPLE ON SITE    -->
	@if(isset($dailyLog['peopleOnSite']))
	<section style="margin-top: 40px; page-break-inside: avoid;">
		<h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-bottom: 10px;">People On Site</h4>

		@if(count($dailyLog['peopleOnSite']) > 0)
		<table width="100%" border="1" cellspacing="0" cellpadding="6" style="border-collapse: collapse;">
			<thead style="background-color: #f0f0f0;">
				<tr>
					<th>Employees</th>
				</tr>
			</thead>
			<tbody>
				@foreach($dailyLog['peopleOnSite'] as $person)
				<tr>
					<td>{{ $person['name'] ?? 'N/A' }}</td>
				</tr>
				@endforeach
			</tbody>
		</table>
		@else
			<p style="color: #999; margin-top: 10px; text-align: center;">No people on site available</p>
		@endif
	</section>
	@endif




    <!--    EMPLOYEE TIME CARDS    -->
	@if(isset($dailyLog['employeeTimeCards']))
	<section style="margin-top: 40px; page-break-inside: avoid;">
		<h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-bottom: 10px;">Employee Time Cards</h4>

		@if(count($dailyLog['employeeTimeCards']) > 0)
		<table width="100%" border="1" cellspacing="0" cellpadding="6" style="border-collapse: collapse;">
			<thead style="background-color: #f0f0f0;">
				<tr>
					<th>S/No</th>
					<th>Employee Name</th>
					<th>Cost Code</th>
					<th>Check In</th>
					<th>Check Out</th>
					<th>Hours Worked</th>
					<th>Status</th>
					<th>Task Notes</th>
				</tr>
			</thead>
			<tbody>
				@foreach($dailyLog['employeeTimeCards'] as $timeCard)
				<tr>
					<td>{{ $loop->iteration }}</td>
					<td>{{ $timeCard['creator']['name'] ?? 'N/A' }}</td>
					<td>{{ $timeCard['cost_code'] ?? 'N/A' }}</td>
					<td>{{ $timeCard['check_in'] ?? 'N/A' }}</td>
					<td>{{ $timeCard['check_out'] ?? 'N/A' }}</td>
					<td>{{ $timeCard['total_working_hours'] ?? 'N/A' }}</td>
					<td>{{ $timeCard['status'] ?? 'N/A' }}</td>
					<td>{{ $timeCard['task_notes'] ?? 'N/A' }}</td>
				</tr>
				@endforeach
			</tbody>
		</table>
		@else
			<p style="color: #999; margin-top: 10px; text-align: center;">No employee time cards available</p>
		@endif
	</section>
	@endif




    <!--    MATERIAL DELIVERED    -->
	@if(isset($dailyLog['peopleNotes']) && is_array($dailyLog['peopleNotes']))
	<section style="margin-top: 40px; page-break-inside: avoid;">
		<h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-bottom: 10px;">People Notes</h4>

		@if(count($dailyLog['peopleNotes']) > 0)
		<table width="100%" border="1" cellspacing="0" cellpadding="6" style="border-collapse: collapse;">
			<thead style="background-color: #f0f0f0;">
				<tr>
					<th>Employee Note</th>
					<th>Visitor Note</th>
					<th>Other Note</th>
				</tr>
			</thead>
			<tbody>
				@if(isset($dailyLog['peopleNotes']))
				<tr>
					<td>{{ $dailyLog['peopleNotes']['employeeNote'] ?? 'N/A' }}</td>
					<td>{{ $dailyLog['peopleNotes']['visitorNote'] ?? 'N/A' }}</td>
					<td>{{ $dailyLog['peopleNotes']['otherNote'] ?? 'N/A' }}</td>
				</tr>
				@endif
			</tbody>
		</table>
		@else
			<p style="color: #999; margin-top: 10px; text-align: center;">No people notes available</p>
		@endif
	</section>
	@endif




    <!--    MATERIAL DELIVERED    -->
	@if(isset($dailyLog['materialDelivered']) && is_array($dailyLog['materialDelivered']))
	<section style="margin-top: 40px; page-break-inside: avoid;">
		<h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-bottom: 10px;">Material Items Delivered</h4>

		@if(count($dailyLog['materialDelivered']) > 0)
		<table width="100%" border="1" cellspacing="0" cellpadding="6" style="border-collapse: collapse;">
			<thead style="background-color: #f0f0f0;">
				<tr>
					<th>S/No</th>
					<th>Material</th>
					<th>UOM</th>
					<th>Delivered By</th>
					<th>Time</th>
					<th>Quantity</th>
					<th>Notes</th>
				</tr>
			</thead>
			<tbody>
				@foreach($dailyLog['materialDelivered'] as $material)
					@foreach($material['delivered_material_item'] as $item)
						<tr>
							<td>{{ $loop->iteration }}</td>
							<td>{{ $item['material_name'] ?? 'N/A' }}</td>
							<td>{{ $item['unit_name'] ?? '' }} {{ $item['unit_abbreviation'] ?? '' }}</td>
							<td>{{ $material['delivered_by'] ?? 'N/A' }}</td>
							<td>{{ $material['time'] ?? 'N/A' }}</td>
							<td>{{ $item['quantity'] ?? 'N/A' }}</td>
							<td>{{ $material['notes'] ?? 'N/A' }}</td>
						</tr>
					@endforeach
				@endforeach
			</tbody>
		</table>
		@else
			<p style="color: #999; margin-top: 10px; text-align: center;">No material items delivered available</p>
		@endif
	</section>
	@endif



    <!--    EQUIPMENTS USED    -->
	@if(isset($dailyLog['materialUsed']) && is_array($dailyLog['materialUsed']))
	<section style="margin-top: 40px; page-break-inside: avoid;">
		<h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-bottom: 10px;">Material Items Used</h4>

		@if(count($dailyLog['materialUsed']) > 0)
		<table width="100%" border="1" cellspacing="0" cellpadding="6" style="border-collapse: collapse;">
			<thead style="background-color: #f0f0f0;">
				<tr>
					<th>S/No</th>
					<th>Material</th>
					<th>Quantity Used</th>
					<th>UOM</th>
					<th>Notes</th>
				</tr>
			</thead>
			<tbody>
				@foreach($dailyLog['materialUsed'] as $material)
					<tr>
						<td>{{ $loop->iteration }}</td>
						<td>{{ $material['material_name'] ?? 'N/A' }}</td>
						<td>{{ $material['quantity'] ?? 'N/A' }}</td>
						<td>{{ $material['unit_name'] ?? '' }} {{ $material['unit_abbreviation'] ?? '' }}</td>
						<td>{{ $material['notes'] ?? 'N/A' }}</td>
					</tr>
				@endforeach
			</tbody>
		</table>
		@else
			<p style="color: #999; margin-top: 10px; text-align: center;">No material items used available</p>
		@endif
	</section>
	@endif



    <!--    EQUIPMENTS DELIVERED    -->
	@if(isset($dailyLog['equipmentDelivered']) && is_array($dailyLog['equipmentDelivered']))
	<section style="margin-top: 40px; page-break-inside: avoid;">
		<h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-bottom: 10px;">Equipments Delivered</h4>

		@if(count($dailyLog['equipmentDelivered']) > 0)
		<table width="100%" border="1" cellspacing="0" cellpadding="6" style="border-collapse: collapse;">
			<thead style="background-color: #f0f0f0;">
				<tr>
					<th>Equipment</th>
					<th>Delivered By</th>
					<th>Time</th>
					<th>Return Status</th>
					<th>Owned / Rental</th>
					<th>Notes</th>
				</tr>
			</thead>
			<tbody>
				@foreach($dailyLog['equipmentDelivered'] as $equipment)
					<tr>
						<td>{{ $equipment['equipment'] ?? 'N/A' }}</td>
						<td>{{ $equipment['deliveredBy'] ?? 'N/A' }}</td>
						<td>{{ $equipment['time'] ?? 'N/A' }}</td>
						<td>{{ $equipment['returnStatus'] ?? 'N/A' }}</td>
						<td>{{ $equipment['ownedOrRental'] ?? 'N/A' }}</td>
						<td>{{ $equipment['notes'] ?? 'N/A' }}</td>
					</tr>
				@endforeach
			</tbody>
		</table>
		@else
			<p style="color: #999; margin-top: 10px; text-align: center;">No equipments delivered available</p>
		@endif
	</section>
	@endif



    <!--    EQUIPMENTS USED    -->
	@if(isset($dailyLog['equipmentUsed']) && is_array($dailyLog['equipmentUsed']))
	<section style="margin-top: 40px; page-break-inside: avoid;">
		<h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-bottom: 10px;">Equipment Used</h4>

		@if(count($dailyLog['equipmentUsed']) > 0)
		<table width="100%" border="1" cellspacing="0" cellpadding="6" style="border-collapse: collapse;">
			<thead style="background-color: #f0f0f0;">
				<tr>
					<th>Equipment</th>
					<th>Hours</th>
					<th>Operators</th>
					<th>Cost Code</th>
					<th>Description</th>
				</tr>
			</thead>
			<tbody>
				@if(isset($dailyLog['equipmentUsed']) && is_array($dailyLog['equipmentUsed']))
					@foreach($dailyLog['equipmentUsed'] as $equipment)
					<tr>
						<td>{{ $equipment['equipment'] ?? 'N/A' }}</td>
						<td>{{ $equipment['hours'] ?? 'N/A' }}</td>
						<td>
							@if(isset($equipment['operator']) && is_array($equipment['operator']) && count($equipment['operator']) > 0)
								@foreach($equipment['operator'] as $operator)
									{{ $operator['name'] }}@if(!$loop->last), @endif
								@endforeach
							@else
								N/A
							@endif
						</td>
						<td>{{ $equipment['costCode'] ?? 'N/A' }}</td>
						<td>{{ $equipment['description'] ?? 'N/A' }}</td>
					</tr>
					@endforeach
				@else
					<tr>
						<td colspan="5" style="text-align:center; color:#666;">No equipment usage data available</td>
					</tr>
				@endif
			</tbody>
		</table>
		@else
			<p style="color: #999; margin-top: 10px; text-align: center;">No equipment used available</p>
		@endif
	</section>
	@endif

@if(isset($dailyLog['equipmentNotes']))
	<section style="margin-top: 40px; page-break-inside: avoid;">
	<table width="100%" border="1" cellspacing="0" cellpadding="6" style="border-collapse: collapse;">
			<thead style="background-color: #f0f0f0;">
				<tr>
					<th>Equipment Note</th>
				</tr>
			</thead>
			<tbody>
				<tr style="text-align: center;">
					<td>{{ $dailyLog['equipmentNotes'] ?? 'N/A' }}</td>
				</tr>
			</tbody>
		</table>
	</section>
@endif


    <!--    INSPECTION & OBSERVATION    -->
	@if(isset($dailyLog['inspections']))
	<section style="margin-top: 40px; page-break-inside: avoid;">
		<h4 style="font-weight: 700; color: #000; text-transform: uppercase; margin-bottom: 10px;">Inspection & Observation</h4>

		@if(count($dailyLog['inspections']) > 0)
		<table width="100%" border="1" cellpadding="6" cellspacing="0" style="border-collapse: collapse;">
			<thead style="background-color: #f0f0f0;">
				<tr>
					<th>S/No</th>
					<th>Name</th>
					<th>Description</th>
					<th>Inspection Type</th>
					<th>Created At</th>
				</tr>
			</thead>
			<tbody>
				@foreach($dailyLog['inspections'] as $inspection)
				<tr>
					<td>{{ $loop->iteration }}</td>
					<td>{{ $inspection['inspectionName'] }}</td>
					<td>{{ $inspection['description'] }}</td>
					<td>{{ $inspection['inspectionType'] }}</td>
					<td>{{ $inspection['created_at'] }}</td>
				</tr>
				@endforeach
			</tbody>
		</table>
		@else
			<p style="color: #999; margin-top: 10px; text-align: center;">No inspections available</p>
		@endif

		<h4 style="font-weight: 700; color: #000; text-transform: uppercase; margin-top: 30px; margin-bottom: 10px;">Inspection Attachments</h4>

		@if(isset($dailyLog['inspectionAttachments']) && is_array($dailyLog['inspectionAttachments']) && count($dailyLog['inspectionAttachments']) > 0)
		<table width="100%" cellspacing="10" cellpadding="0" style="margin-top: 10px;">
			<tr>
				@foreach($dailyLog['inspectionAttachments'] as $attachment)
				<td style="width: 33%; vertical-align: top; padding: 5px; border: 1px solid #ddd; border-radius: 4px;">
					<img src="{{ $attachment['image'] }}" alt="{{ $attachment['name'] }}" style="width: 100%; height: auto; border-radius: 4px;">
					<p style="margin-top: 8px; color: #555; font-weight: 600;">{{ $attachment['name'] }}</p>
					<div style="font-size: 12px; color: #777;">
						<div style="margin-bottom: 4px;">
							<strong>Uploaded By:</strong> {{ $attachment['uploadedBy'] }}
						</div>
						<div>
							<strong>Uploaded At:</strong> {{ $attachment['uploadedAt'] }}
						</div>
					</div>
				</td>
				@if(($loop->iteration % 3) == 0)
			</tr><tr>
				@endif
				@endforeach
			</tr>
		</table>
		@else
		<p style="color: #999; margin-top: 10px; text-align: center;">No inspection attachments available</p>
		@endif
	</section>
	@endif




    <!--    INCIDENTS    -->
	@if(isset($dailyLog['incidents']))
	<section style="margin-top: 3rem; margin-bottom: 3rem; page-break-inside: avoid;">
		<h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-top: 40px; margin-bottom: 10px;">Incidents</h4>
		@if(count($dailyLog['incidents']) > 0)
		<div style="width: 100%; overflow: hidden; border: 1px solid #ddd; border-radius: 6px;">
			<table style="width: 100%; table-layout: fixed; border-collapse: collapse; text-align: left; word-wrap: break-word; page-break-inside: avoid; font-size: 12px;">
				<thead style="background-color: #f3f4f6;">
					<tr>
						<th style="padding: 8px; border: 1px solid #ddd; width: 12%;">Incident Name</th>
						<th style="padding: 8px; border: 1px solid #ddd; width: 8%;">Status</th>
						<th style="padding: 8px; border: 1px solid #ddd; width: 15%;">Employee</th>
						<th style="padding: 8px; border: 1px solid #ddd; width: 12%;">Location</th>
						<th style="padding: 8px; border: 1px solid #ddd; width: 12%;">Illness / Injury</th>
						<th style="padding: 8px; border: 1px solid #ddd; width: 13%;">Incident Outcome</th>
						<th style="padding: 8px; border: 1px solid #ddd; width: 14%;">Created At</th>
						<th style="padding: 8px; border: 1px solid #ddd; width: 14%;">Created By</th>
					</tr>
				</thead>
				<tbody>
					@foreach($dailyLog['incidents'] as $incident)
						<tr>
							<td style="padding: 8px; border: 1px solid #ddd;">{{ $incident['incidentName'] ?? 'N/A' }}</td>
							<td style="padding: 8px; border: 1px solid #ddd;">{{ $incident['status'] ?? 'N/A' }}</td>
							<td style="padding: 8px; border: 1px solid #ddd;">
								@if(isset($incident['employeeList']))
									@foreach($incident['employeeList'] as $employee)
										{{ $employee['name'] }}@if(!$loop->last), @endif
									@endforeach
								@else
									N/A
								@endif
							</td>
							<td style="padding: 8px; border: 1px solid #ddd;">{{ $incident['incidentLocation'] ?? 'N/A' }}</td>
							<td style="padding: 8px; border: 1px solid #ddd;">{{ $incident['illnessInjuryType'] ?? 'N/A' }}</td>
							<td style="padding: 8px; border: 1px solid #ddd;">{{ $incident['injuryDescription'] ?? 'N/A' }}</td>
							<td style="padding: 8px; border: 1px solid #ddd;">{{ $incident['createdAt'] ?? 'N/A' }}</td>
							<td style="padding: 8px; border: 1px solid #ddd;">{{ $incident['createdBy'] ?? 'N/A' }}</td>
						</tr>
					@endforeach
				</tbody>
			</table>
		</div>
		@else
		<p style="color: #999; margin-top: 10px; text-align: center;">No incident available</p>
		@endif

		<table width="100%" border="0" cellspacing="0" cellpadding="6" style="margin-top: 40px; border-collapse: collapse;">
			<tr>
				<td>
					<h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-top: 40px; margin-bottom: 10px;">Incident Attachments</h4>

					<table width="100%" border="0" cellspacing="0" cellpadding="0" style="border-collapse: collapse;">
						<tr>
							@php
								$attachments = json_decode($dailyLog['incidentAttachments'] ?? '[]', true);
								$counter = 0;
							@endphp
							@if(count($attachments) > 0)
							@foreach($attachments as $attachment)
								@foreach($attachment['attachments'] as $file)
									@php
										$counter++;
									@endphp
									@if($counter % 3 == 1)
										</tr><tr>
									@endif
									<td width="33%" valign="top" style="padding-right: 10px;">
										@if(!empty($file['preview_url']))
											<img src="{{ $file['preview_url'] }}" style="width: 100%; height: auto; max-width: 400px; max-height: 400px;" alt="Attachment">
										@else
											No Image
										@endif
										@if(!empty($file['file_name']))
											<p style="margin-top: 5px;"><strong>File Name:</strong> {{ $file['file_name'] }}</p>
										@endif
										@if(!empty($attachment['creator']['name']))
											<p style="margin-top: 5px;"><strong>Created by:</strong> {{ $attachment['creator']['name'] }}</p>
										@endif
										@if(!empty($attachment['created_at']))
											<p style="margin-top: 5px;"><strong>Created at:</strong> {{ $attachment['created_at'] }}</p>
										@endif
									</td>
								@endforeach
							@endforeach
							@else
		<p style="color: #999; margin-top: 10px; text-align: center;">No incident attachment available</p>
		@endif
						</tr>
					</table>

				</td>
			</tr>
		</table>
	</section>
	@endif

    <!--    ISSUES & CONCERNS    -->
	@if(isset($dailyLog['issuesAndConcerns']))
<section style="margin-top: 3rem; margin-bottom: 3rem; page-break-inside: avoid;">
    <h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-top: 40px; margin-bottom: 10px;">Issues &amp; Concerns</h4>
	@if(count($dailyLog['issuesAndConcerns']) > 0)
    <div style="overflow-x: auto; border: 1px solid #ddd; border-radius: 6px;">
        <table style="width: 100%; border-collapse: collapse; text-align: left;">
            <thead style="background-color: #f3f4f6;">
                <tr>
					<th style="padding: 8px 16px; border: 1px solid #ddd;">S/No</th>
                    <th style="padding: 8px 16px; border: 1px solid #ddd;">Category</th>
                    <th style="padding: 8px 16px; border: 1px solid #ddd;">Issue Type</th>
                    <th style="padding: 8px 16px; border: 1px solid #ddd;">Assigned To</th>
                    <th style="padding: 8px 16px; border: 1px solid #ddd;">Description</th>
					<th style="padding: 8px 16px; border: 1px solid #ddd;">Created At</th>
                </tr>
            </thead>
            <tbody>
                @if(isset($dailyLog['issuesAndConcerns']))
                    @foreach($dailyLog['issuesAndConcerns'] as $issue)
                    <tr>
							<td style="padding: 8px 16px; border: 1px solid #ddd;">{{ $loop->iteration }}</td>
                        <td style="padding: 8px 16px; border: 1px solid #ddd;">{{ $issue['category'] ?? 'N/A' }}</td>
                        <td style="padding: 8px 16px; border: 1px solid #ddd;">{{ $issue['issueType'] ?? 'N/A' }}</td>
                        <td style="padding: 8px 16px; border: 1px solid #ddd;">
							@if(isset($issue['assignedTo']))
									@foreach($issue['assignedTo'] as $employee)
										{{ $employee['name'] }}@if(!$loop->last), @endif
									@endforeach
								@else
									N/A
								@endif
						</td>
                        <td style="padding: 8px 16px; border: 1px solid #ddd;">{{ $issue['description'] ?? 'N/A' }}</td>
							<td style="padding: 8px 16px; border: 1px solid #ddd;">{{ $issue['createdAt'] ?? 'N/A' }}</td>
                    </tr>
                    @endforeach
                @else
                    <tr>
                        <td colspan="5" style="padding: 8px 16px; text-align: center; color: #888;">No issues or concerns found</td>
                    </tr>
                @endif
            </tbody>
        </table>
    </div>
	@else
	<p style="color: #999; margin-top: 10px; text-align: center;">No incident attachment available</p>
	@endif

    {{-- <h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-top: 40px; margin-bottom: 10px;">Issue &amp; Concern Attachments</h4>

    @if(isset($dailyLog['issueAttachments']) && is_array($dailyLog['issueAttachments']) && count($dailyLog['issueAttachments']) > 0)
        <table style="width: 100%; border-collapse: collapse;">
            <tbody>
            @foreach($dailyLog['issueAttachments'] as $attachment)
            <tr>
                <td style="border: 1px solid #ddd; padding: 8px; vertical-align: top; width: 150px;">
                    <img src="{{ $attachment['image'] }}" alt="{{ $attachment['name'] }}" style="max-width: 140px; max-height: 140px; display: block; border-radius: 6px;">
                </td>
                <td style="border: 1px solid #ddd; padding: 8px; vertical-align: top;">
                    <p style="margin:0 0 0.5rem 0; color: #555; font-weight: 600;">{{ $attachment['name'] }}</p>
                    <p style="margin:0; color: #666;"><strong>Uploaded By:</strong> {{ $attachment['uploadedBy'] ?? 'N/A' }}</p>
                    <p style="margin:0; color: #666;"><strong>Uploaded At:</strong> {{ $attachment['uploadedAt'] ?? 'N/A' }}</p>
                </td>
            </tr>
            @endforeach
            </tbody>
        </table>
    @else
        <p style="color: #888; text-align: center; margin-top: 1rem;">No issue attachments available</p>
    @endif --}}
</section>
@endif
<table width="100%" border="0" cellspacing="0" cellpadding="6" style="margin-top: 40px; border-collapse: collapse;">
    <tr>
        <td>
            <h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-top: 40px; margin-bottom: 10px;">
                Issues & Concerns Attachments
            </h4>
			@if(isset($dailyLog['issuesAndConcernsAttachments']) && count($dailyLog['issuesAndConcernsAttachments']) > 0)
            <table width="100%" border="0" cellspacing="0" cellpadding="0" style="border-collapse: collapse;">
                <tr>
                    @php
                        $issues = $dailyLog['issuesAndConcernsAttachments'] ?? [];
                        $counter = 0;
                    @endphp

                    @if(count($issues) > 0)
                        @foreach($issues as $issue)
                            @foreach($issue['attachments'] as $attachment)
                                @php $counter++; @endphp

                                @if($counter % 3 == 1)
                                    </tr><tr>
                                @endif

                                <td width="33%" valign="top" style="padding-right: 10px;">
                                    <img src="{{ $attachment }}" alt="Issue Attachment"
                                         style="width: 100%; height: auto; max-width: 400px; max-height: 400px;" />
                                    <p style="margin-top: 5px; word-break: break-word; max-height: 200px; overflow-y: auto;"><strong>Description:</strong>{{ $issue['description'] }}</p>
                                </td>
                            @endforeach
                        @endforeach
                    @else
                        <td colspan="3" style="color: #999; margin-top: 10px; text-align: center;">
                            No issues or concerns attachments available.
                        </td>
                    @endif
                </tr>
            </table>
			@else
				<p style="color: #999; margin-top: 10px; text-align: center;">No issues or concerns attachments available.</p>
			@endif
        </td>
    </tr>
</table>



    <!--    SURVEY    -->
	@if(isset($dailyLog['survey']))
<section style="margin-top: 3rem; margin-bottom: 3rem; page-break-inside: avoid;">
    <h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-top: 40px; margin-bottom: 10px;">Survey</h4>
	@if(count($dailyLog['survey']) > 0)
    <div style="overflow-x: auto; border: 1px solid #ddd; border-radius: 6px;">
        <table style="width: 100%; border-collapse: collapse; text-align: left;">
            <thead style="background-color: #f3f4f6;">
                <tr>
					<th style="padding: 8px 16px; border: 1px solid #ddd;">S/No</th>
                    <th style="padding: 8px 16px; border: 1px solid #ddd;">Question</th>
                    <th style="padding: 8px 16px; border: 1px solid #ddd;">Answer</th>
                    <th style="padding: 8px 16px; border: 1px solid #ddd;">Description</th>
                </tr>
            </thead>
            <tbody>
                @if(isset($dailyLog['survey']))
                    @foreach($dailyLog['survey'] as $question)
                    <tr>
                        <td style="padding: 8px 16px; border: 1px solid #ddd;">{{ $loop->iteration }}</td>
                        <td style="padding: 8px 16px; border: 1px solid #ddd;">{{ $question['question'] ?? 'N/A' }}</td>
                        <td style="padding: 8px 16px; border: 1px solid #ddd;">{{ $question['answer'] ?? 'N/A' }}</td>
                        <td style="padding: 8px 16px; border: 1px solid #ddd;">{{ $question['description'] ?? 'N/A' }}</td>
                    </tr>
                    @endforeach
                @else
                    <tr>
                        <td colspan="4" style="padding: 8px 16px; text-align: center; color: #888;">No survey questions found</td>
                    </tr>
                @endif
            </tbody>
        </table>
    </div>
	@else
	<p style="color: #888; text-align: center; margin-top: 1rem;">No survey details available</p>
@endif
    <table width="100%" border="0" cellspacing="0" cellpadding="6" style="margin-top: 40px; border-collapse: collapse;">
		<tr>
			<td>
				<h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-top: 40px; margin-bottom: 10px;">Survey Attachments</h4>
    @php
        $surveyAttachments = is_string($dailyLog['surveyAttachments'] ?? null) ? json_decode($dailyLog['surveyAttachments'], true) : null;
    @endphp

    @if(is_array($surveyAttachments) && count($surveyAttachments) > 0)
	<table width="100%" border="0" cellspacing="0" cellpadding="0" style="border-collapse: collapse;">
		<tr>
			@php
				$counter = 0;
			@endphp
            @foreach($surveyAttachments as $attachment)
			 @if(isset($attachment['preview_url']) && !empty($attachment['preview_url']))
                    @php
                        $counter++;
                    @endphp
                    @if($counter % 3 == 1)
                        </tr><tr>
                    @endif
                    <td width="33%" valign="top" style="padding-right: 10px;">
                        @if(!empty($attachment['preview_url']))
                            <img src="{{ $attachment['preview_url'] }}" style="width: 100%; height: auto; max-width: 400px; max-height: 400px;" alt="Attachment">
                        @else
                            No Image
                        @endif
                        <p style="margin-top: 5px;"><strong>File Name:</strong> {{ $attachment['file_name'] ?? '' }}</p>
                        <p style="margin-top: 5px;"><strong>Created by:</strong> {{ $attachment['creator']['name'] ?? '' }}</p>
                        <p style="margin-top: 5px;"><strong>Created at:</strong> {{ $attachment['created_at'] ?? '' }}</p>
                    </td>
            @endif
            @endforeach
		</tr>
	</table>
    @else
        <p style="color: #888; text-align: center; margin-top: 1rem;">No survey attachments available</p>
    @endif

</td>
</tr>
</table>
</section>
@endif

</div>
</body>
</html>
