<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1.0" />
	<title>Inspection Report</title>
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
		}

		td a {
			color: #0066cc;
			text-decoration: none;
		}

		td a:hover {
			text-decoration: underline;
		}

		.status-icons span {
			margin-right: 15px;
			display: inline-flex;
			align-items: center;
		}

		.status-icons svg {
			width: 16px;
			height: 16px;
			margin-right: 5px;
			vertical-align: middle;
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

		.footer {
			text-align: center;
			margin-top: 50px;
			font-size: 0.85rem;
			color: #999;
		}
	</style>
</head>
<body>

<div class="container">
	<h1>Inspection Report</h1>

	<!-- Project Details -->
	<!-- Project Details -->
	<div class="section">
		<div class="section-title">Project Details</div>
		<table>
			<tr>
				<th>Project Name</th>
				<td>{{ $inspection['project']['project_name'] ?? 'N/A' }}</td>
				<th>Start Date</th>
				<td>{{ $inspection['project']['start_date'] ?? 'N/A' }}</td>
			</tr>
			<tr>
				<th>Report Created Date</th>
				<td>{{$inspection['inspection']['created_at'] ?? 'N/A'}}</td>
				<th>End Date</th>
				<td>{{ $inspection['project']['end_date'] ?? 'N/A' }}</td>
			</tr>
			<tr>
				<th>Project ID</th>
				<td>{{ $inspection['project']['project_id'] ?? 'N/A' }}</td>
				<th></th>
				<td></td>
			</tr>
			<tr>
				<th>Inspected By</th>
				<td>{{ $inspection['inspection']['created_by'] ?? 'N/A' }}</td>
				<th></th>
				<td></td>
			</tr>
		</table>
	</div>

	<!-- Inspection Items -->
	<div class="section">
		<div class="section-title">Inspection Items</div>
		<table>
			<tr>
				<th>S/No</th>
				<th>Title</th>
				<th>Description</th>
				<th>Status</th>
				<th>Attachment</th>
			</tr>
			@if(isset($inspection['inspection']['dynamic_data']) && is_array($inspection['inspection']['dynamic_data']) && count($inspection['inspection']['dynamic_data']) > 0)
			@foreach ($inspection['inspection']['dynamic_data'] as $serialNumber => $item)
			<tr>
				<td>{{ $serialNumber + 1 }}</td>
				<td>{{ $item['title'] ?? 'N/A' }}</td>
				<td>{{ $item['details'] ?? 'N/A' }}</td>
				@if ($item['responseType'] == 'yes-no')
				<td class="status-icons">
					<span style="vertical-align: middle;">
					  <input type="radio" name="report_status" value="approved" {{ isset($item['value']) && $item['value'] == 'yes' ? 'checked' : '' }}>
					  Yes
					</span>
							<span style="vertical-align: middle;">
					  <input type="radio" name="report_status" value="approved" {{ isset($item['value']) && $item['value'] == 'no' ? 'checked' : '' }}>
					  No
					</span>
							<span style="vertical-align: middle;">
					  <input type="radio" name="report_status" value="approved" {{ isset($item['value']) && $item['value'] == 'not-applicable' ? 'checked' : '' }}>
					  N/A
					</span>
						</td>
				@elseif ($item['responseType'] == 'conforming-non-conforming')
				<td class="status-icons">
					<span style="vertical-align: middle;">
					<input type="radio" name="report_status" value="approved" {{ isset($item['value']) && $item['value'] == 'conforming' ? 'checked' : '' }}>
					Conforming
				  </span>
						  <span style="vertical-align: middle;">
					<input type="radio" name="report_status" value="approved" {{ isset($item['value']) && $item['value'] == 'non' ? 'checked' : '' }}>
					Non Conforming
				  </span>
						  <span style="vertical-align: middle;">
					<input type="radio" name="report_status" value="approved" {{ isset($item['value']) && $item['value'] == 'not-applicable' ? 'checked' : '' }}>
					N/A
				  </span>
				  </td>
				  @elseif ($item['responseType'] == 'pass-fail')
				  <td class="status-icons">
				  <span style="vertical-align: middle;">
					<input type="radio" name="report_status" value="approved" {{ isset($item['value']) && $item['value'] == 'pass' ? 'checked' : '' }}>
					Pass
				  </span>
						  <span style="vertical-align: middle;">
					<input type="radio" name="report_status" value="approved" {{ isset($item['value']) && $item['value'] == 'fail' ? 'checked' : '' }}>
					Fail
				  </span>
						  <span style="vertical-align: middle;">
					<input type="radio" name="report_status" value="approved" {{ isset($item['value']) && $item['value'] == 'not-applicable' ? 'checked' : '' }}>
					N/A
				  </span>
				</td>
				@elseif ($item['responseType'] == 'true-false')
				<td class="status-icons">
					<span style="vertical-align: middle;">
					<input type="radio" name="report_status" value="approved" {{ isset($item['value']) && $item['value'] == 'true' ? 'checked' : '' }}>
					True
					</span>
					<span style="vertical-align: middle;">
					<input type="radio" name="report_status" value="approved" {{ isset($item['value']) && $item['value'] == 'false' ? 'checked' : '' }}>
					False
					</span>
					<span style="vertical-align: middle;">
					<input type="radio" name="report_status" value="approved" {{ isset($item['value']) && $item['value'] == 'not-applicable' ? 'checked' : '' }}>
					N/A
					</span>
				</td>
				@elseif ($item['responseType'] == 'safe-at-risk')
				<td class="status-icons">
					<span style="vertical-align: middle;">
					<input type="radio" name="report_status" value="approved" {{ isset($item['value']) && $item['value'] == 'safe' ? 'checked' : '' }}>
					Safe
					</span>
					<span style="vertical-align: middle;">
					<input type="radio" name="report_status" value="approved" {{ isset($item['value']) && $item['value'] == 'at' ? 'checked' : '' }}>
					At Risk
					</span>
					<span style="vertical-align: middle;">
					<input type="radio" name="report_status" value="approved" {{ isset($item['value']) && $item['value'] == 'not-applicable' ? 'checked' : '' }}>
					N/A
					</span>
				</td>
				  @else
					<td>{{ isset($item['value']) ? $item['value'] : 'N/A' }}</td>
				@endif
				<td>
					@if(isset($item['attachment']['filename']) && isset($item['attachment']['url']))
						<a
							href="{{ url('/download-from-s3?key=' . urlencode($item['attachment']['url'])) }}"
							target="_blank"
							rel="noreferrer"
							download
						>
							{{ $item['attachment']['filename'] ?? 'N/A' }}
						</a>
					@else
						N/A
					@endif
				</td>
				</tr>
			@endforeach
			@else
			<tr>
				<td colspan="4">No inspection items available</td>
			</tr>
			@endif
		</table>
	</div>
	@if(isset($inspection['inspection']['attachments']) && is_array($inspection['inspection']['attachments']))
	<table width="100%" border="0" cellspacing="0" cellpadding="6" style="margin-top: 40px; border-collapse: collapse;">
		<tr>
			<td>
				<h4 style="font-size: 14px; font-weight: bold; text-transform: uppercase; color: #000; margin-top: 40px; margin-bottom: 10px;">Incident Attachments</h4>
				@if(count($inspection['inspection']['attachments']) > 0)
				<table width="100%" border="0" cellspacing="0" cellpadding="0" style="border-collapse: collapse;">
					<tr>
						@php
							$counter = 0;
						@endphp
						@foreach($inspection['inspection']['attachments'] as $serialNumber => $file)
						@if(isset($file['url']))
							@php
								$counter++;
							@endphp
								@if($counter % 2 == 1)
									</tr><tr>
								@endif

								<td width="50%" valign="top" style="padding-right: 10px;">

										<img src={{ $file['url'] }} style="width: 100%; height: auto; max-width: 400px; max-height: 400px;" alt="Attachment">
										<p style="margin-top: 5px;"><strong>File Name:</strong> {{ $file['filename'] ?? '' }}</p>

								</td>
								@endif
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
		<div ><div>{{ $inspection['inspection']['signature'] ?? '' }}</div><div class="signature">Signature</div></div>
	</div>
	<div class="footer">
		Report generated on {{ $inspection['inspection']['created_at'] ?? 'N/A' }} by {{ $inspection['inspection']['created_by'] ?? 'N/A' }} user , {{ $inspection['inspection']['created_by_role'] ?? 'N/A' }}.
	</div>
</div>

</body>
</html>
