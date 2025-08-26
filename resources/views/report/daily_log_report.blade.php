<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
    <style>
        body {
            font-family: 'Inter', sans-serif;
            -webkit-print-color-adjust: exact;
            background-color: #f9fafb;
        }
    </style>
</head>
<body class="p-10 text-sm text-gray-800">
<div class="max-w-6xl mx-auto bg-white rounded-2xl p-8">
    <h1 class="text-2xl font-extrabold text-gray-900 uppercase tracking-wide">Daily Construction Report</h1>
    <div class="flex justify-between items-start mt-3">
        <div>
            <h4 class="font-extrabold text-gray-900 uppercase tracking-wide my-3">Project Details</h4>
            <p class="text-gray-600 mt-1">Project Name&nbsp; : &nbsp;<span class="font-semibold">{{ $dailyLog['projectDetails']['projectName'] }}</span>
            </p>
            <p class="text-gray-600 mt-1">Type&nbsp; : &nbsp;<span class="font-semibold">{{ $dailyLog['projectDetails']['type'] }}</span></p>
            <p class="text-gray-600 mt-1">Customer Name&nbsp; : &nbsp;<span class="font-semibold">{{ $dailyLog['projectDetails']['customerName'] }}</span>
            </p>
            <p class="text-gray-600 mt-1">Address&nbsp; : &nbsp;<span class="font-semibold">{{ $dailyLog['projectDetails']['address'] }}</span></p>
        </div>

        <div class="text-sm text-right">
            <div>
                <h4 class="font-extrabold text-gray-900 uppercase tracking-wide my-3">Report Details</h4>
				@if(isset($dailyLog['reportDetails']))
                <p class="text-gray-600 mt-1">Report No&nbsp; : &nbsp;<span class="font-semibold">{{ $dailyLog['reportDetails']['reportNo'] }}</span></p>
               @endif
				@if(isset($dailyLog['projectDetails']))
				<p class="text-gray-600 mt-1">Created Date&nbsp; : &nbsp;<span class="font-semibold">{{ $dailyLog['projectDetails']['createdDate'] }}</span>
                </p>
                <p class="text-gray-600 mt-1">Created Time&nbsp; : &nbsp;<span class="font-semibold">{{ $dailyLog['projectDetails']['createdTime'] }}</span></p>
                <p class="text-gray-600 mt-1">Created By&nbsp; : &nbsp;<span class="font-semibold">{{ $dailyLog['projectDetails']['createdBy'] }}</span></p>
				@endif
            </div>
        </div>
    </div>



    <!--    GENERAL DETAILS    -->
	@if(isset($dailyLog['generalDetails']))
    <section class="my-12">
        <h4 class="font-extrabold text-gray-900 uppercase tracking-wide my-3 ml-1">General Details</h4>
        <div class="grid grid-cols-1 gap-4">
            <div class="overflow-auto rounded-md border">
                <table class="w-full text-left border-collapse">
                    <thead class="bg-gray-100">
                    <tr>
                        <th class="px-4 py-2">Arrival Date</th>
                        <th class="px-4 py-2">Arrival Time</th>
                        <th class="px-4 py-2">Task Performed</th>
                        <th class="px-4 py-2">Departure</th>
                    </tr>
                    </thead>
                    <tbody>
                    <tr class="border-t">
                        <td class="px-4 py-2">{{ $dailyLog['generalDetails']['arrivalLog']['arrivalDate'] }}</td>
                        <td class="px-4 py-2">{{ $dailyLog['generalDetails']['arrivalLog']['arrivalTime'] }}</td>
                        <td class="px-4 py-2">{{ $dailyLog['generalDetails']['arrivalLog']['taskPerformed'] }}</td>
                        <td class="px-4 py-2">{{ $dailyLog['generalDetails']['arrivalLog']['departure'] }}</td>
                    </tr>
                    </tbody>
                </table>
            </div>

            <div class="overflow-auto rounded-md border">
                <table class="w-full text-left border-collapse">
                    <thead class="bg-gray-100">
                    <tr>
                        <th class="px-4 py-2">Temperature</th>
                        <th class="px-4 py-2">Condition</th>
                        <th class="px-4 py-2">Notes</th>
                    </tr>
                    </thead>
                    <tbody>
                    <tr class="border-t">
                        <td class="px-4 py-2">{{ $dailyLog['generalDetails']['weather']['temperature'] }}</td>
                        <td class="px-4 py-2">{{ $dailyLog['generalDetails']['weather']['condition'] }}</td>
                        <td class="px-4 py-2">{{ $dailyLog['generalDetails']['weather']['notes'] }}</td>
                    </tr>
                    </tbody>
                </table>
            </div>

            <div class="overflow-auto rounded-md border">
                <table class="w-full text-left border-collapse">
                    <thead class="bg-gray-100">
                    <tr>
                        <th class="px-4 py-2">Job Site Name</th>
                        <th class="px-4 py-2">Site Condition</th>
                        <th class="px-4 py-2">Notes</th>
                    </tr>
                    </thead>
                    <tbody>
                    <tr class="border-t">
                        <td class="px-4 py-2">{{ $dailyLog['generalDetails']['jobSite']['siteName'] }}</td>
                        <td class="px-4 py-2">{{ $dailyLog['generalDetails']['jobSite']['siteCondition'] }}</td>
                        <td class="px-4 py-2">{{ $dailyLog['generalDetails']['jobSite']['notes'] }}</td>
                    </tr>
                    </tbody>
                </table>
            </div>

            <div class="overflow-auto rounded-md border">
                <table class="w-full text-left border-collapse">
                    <thead class="bg-gray-100">
                    <tr>
                        <th class="px-4 py-2">Weather Delay</th>
                        <th class="px-4 py-2">Schedule Delay</th>
                    </tr>
                    </thead>
                    <tbody>
                    <tr class="border-t">
                        <td class="px-4 py-2">{{ $dailyLog['generalDetails']['delays']['weatherDelay'] }}</td>
                        <td class="px-4 py-2">{{ $dailyLog['generalDetails']['delays']['scheduleDelay'] }}</td>
                    </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </section>
	@endif



    <!--    WORK LOG DETAILS    -->
	@if(isset($dailyLog['workLogDetails']) && is_array($dailyLog['workLogDetails']))

    <section class="my-12">
        <h4 class="font-extrabold text-gray-900 uppercase tracking-wide my-3 ml-1">Work Log Details</h4>
        <div class="overflow-auto rounded-md border">
            <table class="w-full text-left border-collapse">
                <thead class="bg-gray-100">
                <tr>
                    <th class="px-4 py-2">Activity</th>
                    <th class="px-4 py-2">Qty</th>
                    <th class="px-4 py-2">Unit</th>
                    <th class="px-4 py-2">Team</th>
                    <th class="px-4 py-2">Work Type</th>
                </tr>
                </thead>
                <tbody>
                    @foreach($dailyLog['workLogDetails'] as $workLog)
                    <tr class="border-t">
                        <td class="px-4 py-2">{{ $workLog['activity'] ?? 'N/A' }}</td>
                        <td class="px-4 py-2">{{ $workLog['qty'] ?? 'N/A' }}</td>
                        <td class="px-4 py-2">{{ $workLog['unit'] ?? 'N/A' }}</td>
                        <td class="px-4 py-2"> @foreach($workLog['team'] as $team) {{ $team['first_name'] ?? 'N/A' }} {{ $team['last_name'] ?? 'N/A' }}, @endforeach</td>
                        <td class="px-4 py-2">{{ $workLog['workType'] ?? 'N/A' }}</td>
                    </tr>
                    @endforeach
                </tbody>
            </table>
        </div>

        <h4 class="font-extrabold text-gray-900 uppercase tracking-wide mt-8 mb-3 ml-1">Work Log Attachments</h4>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
			<span class="hidden">{{$workLogAttachments = json_encode($dailyLog['workLogAttachments'])}}</span>

			 @foreach((json_decode($workLogAttachments, true)) as $attachment)
            @if(isset($attachment['attachments']) && count($attachment['attachments']) > 0)
            @foreach($attachment['attachments'] as $file)
            <div class="bg-gray-100 p-4 rounded-lg shadow-md">
                <img src="{{ $file['preview_url'] ?? '' }}" alt="Image 1" class="w-full h-48 object-cover object-center rounded-lg">
                <p class="mt-4 text-gray-500 font-semibold ml-1.5">{{ $file['file_name'] ?? '' }}</p>
                <div class="flex items-center text-sm text-gray-500 mt-2 space-x-2 ml-1">
                    <div class="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                             class="size-4">
                            <path fill-rule="evenodd"
                                  d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                                  clip-rule="evenodd"/>
                        </svg>
                        <span class="ml-2 mr-2">Created by {{ $attachment['creator']['name'] ?? '' }}</span>
                    </div>
                    <div class="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                             class="size-4">
                            <path fill-rule="evenodd"
                                  d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z"
                                  clip-rule="evenodd"/>
                        </svg>
                        <span class="ml-2">{{ $file['created_at'] ?? '' }}</span>
                    </div>
                </div>
            </div>
            @endforeach
            @endif
            @endforeach

        </div>
    </section>
	@endif



    <!--    PEOPLE ON SITE    -->
    @if(isset($dailyLog['peopleOnSite']) && count($dailyLog['peopleOnSite']) > 0)
    <section class="my-12">
        <div class="flex justify-between items-start">
            <div>
                <h4 class="font-extrabold text-gray-900 uppercase tracking-wide my-3">People On Site</h4>
                <div class="flex text-gray-600 mt-1 space-x-4">
                    @foreach($dailyLog['peopleOnSite'] as $person)
                    <div class="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                             class="size-4">
                            <path fill-rule="evenodd"
                                  d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                                  clip-rule="evenodd"/>
                        </svg>

                        <span class="ml-2 mr-2">{{$person['name'] }}</span>
                    </div>
                    @endforeach
                </div>
            </div>
        </div>
    </section>
    @endif



    <!--    EMPLOYEE TIME CARDS    -->
    @if(isset($dailyLog['employeeTimeCards']) && count($dailyLog['employeeTimeCards']) > 0)
    <section class="my-12">
        <h4 class="font-extrabold text-gray-900 uppercase tracking-wide my-3 ml-1">Employee Time Cards</h4>

        <div class="overflow-auto rounded-md border">
            <table class="w-full text-left border-collapse">
                <thead class="bg-gray-100">
                <tr>
                    <th class="px-4 py-2">Employee Name</th>
                    <th class="px-4 py-2">Cost Code</th>
                    <th class="px-4 py-2">Check In</th>
                    <th class="px-4 py-2">Check Out</th>
                    <th class="px-4 py-2">Hours Worked</th>
                    <th class="px-4 py-2">Status</th>
					<th class="px-4 py-2">Task Notes</th>
                </tr>
                </thead>
                <tbody>
	                @foreach($dailyLog['employeeTimeCards'] as $timeCard)
                <tr class="border-t">
                    <td class="px-4 py-2">{{ $timeCard['creator']['name'] }}</td>
                    <td class="px-4 py-2">{{ $timeCard['cost_code'] }}</td>
                    <td class="px-4 py-2">{{ $timeCard['check_in'] }}</td>
                    <td class="px-4 py-2">{{ $timeCard['check_out'] ?? 'N/A' }}</td>
                    <td class="px-4 py-2">{{ $timeCard['total_working_hours'] ?? 'N/A' }}</td>
                    <td class="px-4 py-2">{{ $timeCard['status'] }}</td>
					<td class="px-4 py-2">{{ $timeCard['task_notes'] ?? 'N/A' }}</td>
                </tr>
                @endforeach
                </tbody>
            </table>
        </div>
    </section>
    @endif



    <!--    MATERIAL DELIVERED    -->
    @if(isset($dailyLog['materialDelivered']) && count($dailyLog['materialDelivered']) > 0)
    <section class="my-12">
        <h4 class="font-extrabold text-gray-900 uppercase tracking-wide my-3 ml-1">People Notes</h4>

        <div class="overflow-auto rounded-md border">
            <table class="w-full text-left border-collapse">
                <thead class="bg-gray-100">
                <tr>
                    <th class="px-4 py-2">Employee Note</th>
                    <th class="px-4 py-2">Visitor Note</th>
                    <th class="px-4 py-2">Other Note</th>
                </tr>
                </thead>
                <tbody>
				@if(isset($dailyLog['peopleNotes']))
				<tr class="border-t">
                    <td class="px-4 py-2">{{ $dailyLog['peopleNotes']['employeeNote'] }}</td>
                    <td class="px-4 py-2">{{ $dailyLog['peopleNotes']['visitorNote'] }}</td>
                    <td class="px-4 py-2">{{ $dailyLog['peopleNotes']['otherNote'] }}</td>
                </tr>
				@endif
                </tbody>
            </table>
        </div>
    </section>
    @endif



    <!--    MATERIAL DELIVERED    -->
    @if(isset($dailyLog['materialDelivered']) && count($dailyLog['materialDelivered']) > 0)
    <section class="my-12">
        <h4 class="font-extrabold text-gray-900 uppercase tracking-wide my-3 ml-1">Material Items Delivered</h4>
        <div class="overflow-auto rounded-md border">
            <table class="w-full text-left border-collapse">
                <thead class="bg-gray-100">
                <tr>
                    <th class="px-4 py-2">Material</th>
                    <th class="px-4 py-2">UOM</th>
                    <th class="px-4 py-2">Delivered By</th>
                    <th class="px-4 py-2">Time</th>
                    <th class="px-4 py-2">Quantity</th>
                    <th class="px-4 py-2">Notes</th>
                </tr>
                </thead>
                <tbody>
                @foreach($dailyLog['materialDelivered'] as $material)
				@foreach($material['delivered_material_item'] as $item)
                <tr class="border-t">

                    <td class="px-4 py-2">
                            {{ $item['material_name'] }}
                    </td>
					<td class="px-4 py-2">{{ $item['unit_name'] }} {{ $item['unit_abbreviation'] }}</td>
                    <td class="px-4 py-2">{{ $material['delivered_by'] ?? 'N/A' }}</td>
                    <td class="px-4 py-2">{{ $material['time'] ?? 'N/A' }}</td>
                    <td class="px-4 py-2">{{ $item['quantity'] ?? 'N/A' }}</td>
                    <td class="px-4 py-2">{{ $material['notes'] ?? 'N/A' }}</td>

                </tr>
				@endforeach
                @endforeach
                </tbody>
            </table>
        </div>
    </section>
    @endif


    <!--    EQUIPMENTS USED    -->
    @if(isset($dailyLog['materialUsed']) && count($dailyLog['materialUsed']) > 0)
    <section class="my-12">
        <h4 class="font-extrabold text-gray-900 uppercase tracking-wide my-3 ml-1">Material Items Used</h4>
        <div class="overflow-auto rounded-md border">
            <table class="w-full text-left border-collapse">
                <thead class="bg-gray-100">
                <tr>
                    <th class="px-4 py-2">Material</th>
                    <th class="px-4 py-2">Quantity Used</th>
                    <th class="px-4 py-2">UOM</th>
                    <th class="px-4 py-2">Notes</th>
                </tr>
                </thead>
                <tbody>
  			@foreach($dailyLog['materialUsed'] as $material)
                <tr class="border-t">
                    <td class="px-4 py-2">{{ $material['material_name'] }}</td>
                    <td class="px-4 py-2">{{ $material['quantity'] }}</td>
                    <td class="px-4 py-2">{{ $material['unit_name'] }} {{ $material['unit_abbreviation'] }}</td>
                    <td class="px-4 py-2">{{ $material['notes'] }}</td>
                </tr>
            @endforeach
                </tbody>
            </table>
        </div>
    </section>
    @endif


    <!--    EQUIPMENTS DELIVERED    -->
    @if(isset($dailyLog['equipmentDelivered']) && count($dailyLog['equipmentDelivered']) > 0)
    <section class="my-12">
        <h4 class="font-extrabold text-gray-900 uppercase tracking-wide my-3 ml-1">Equipments Delivered</h4>
        <div class="overflow-auto rounded-md border">
            <table class="w-full text-left border-collapse">
                <thead class="bg-gray-100">
                <tr>
                    <th class="px-4 py-2">Equipment</th>
                    <th class="px-4 py-2">Delivered By</th>
                    <th class="px-4 py-2">Time</th>
                    <th class="px-4 py-2">Return Status</th>
                    <th class="px-4 py-2">Owned / Rental</th>
                    <th class="px-4 py-2">Notes</th>
                </tr>
                </thead>
                <tbody>
                @foreach($dailyLog['equipmentDelivered'] as $equipment)
                    <tr class="border-t">
                        <td class="px-4 py-2">{{ $equipment['equipment'] ?? 'N/A' }}</td>
                        <td class="px-4 py-2">{{ $equipment['deliveredBy'] ?? 'N/A' }}</td>
                        <td class="px-4 py-2">{{ $equipment['time'] ?? 'N/A' }}</td>
                        <td class="px-4 py-2">{{ $equipment['returnStatus'] ?? 'N/A' }}</td>
                        <td class="px-4 py-2">{{ $equipment['ownedOrRental'] ?? 'N/A' }}</td>
                        <td class="px-4 py-2">{{ $equipment['notes'] ?? 'N/A' }}</td>
                    </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    </section>
    @endif


    <!--    EQUIPMENTS USED    -->
    @if(isset($dailyLog['equipmentUsed']) && count($dailyLog['equipmentUsed']) > 0)
    <section class="my-12">
        <h4 class="font-extrabold text-gray-900 uppercase tracking-wide my-3 ml-1">Equipment Used</h4>
        <div class="overflow-auto rounded-md border">
            <table class="w-full text-left border-collapse">
                <thead class="bg-gray-100">
                <tr>
                    <th class="px-4 py-2">Equipment</th>
                    <th class="px-4 py-2">Hours</th>
                    <th class="px-4 py-2">Operators</th>
                    <th class="px-4 py-2">Cost Code</th>
                    <th class="px-4 py-2">Description</th>
                </tr>
                </thead>
                <tbody>
                @if(isset($dailyLog['equipmentUsed']) && is_array($dailyLog['equipmentUsed']))
                    @foreach($dailyLog['equipmentUsed'] as $equipment)
                    <tr class="border-t">
                        <td class="px-4 py-2">{{ $equipment['equipment'] ?? 'N/A' }}</td>
                        <td class="px-4 py-2">{{ $equipment['hours'] ?? 'N/A' }}</td>
                        <td class="px-4 py-2">
                        @if(isset($equipment['operator']))
						@foreach($equipment['operator'] as $operator)

                                {{ $operator['name'] }},
                            @endforeach
                        @else
                            N/A
                        @endif
					</td>
                        <td class="px-4 py-2">{{ $equipment['costCode'] ?? 'N/A' }}</td>
                        <td class="px-4 py-2">{{ $equipment['description'] ?? 'N/A' }}</td>
                    </tr>
                    @endforeach
                @else
                    <tr class="border-t">
                        <td colspan="5" class="px-4 py-2 text-center text-gray-500">No equipment usage data available</td>
                    </tr>
                @endif
                </tbody>
            </table>
        </div>
    </section>
    @endif


    <!--    INSPECTION & OBSERVATION    -->
    @if(isset($dailyLog['inspections']) && count($dailyLog['inspections']) > 0)
    <section class="my-12">
        <h4 class="font-extrabold text-gray-900 uppercase tracking-wide my-3 ml-1">Inspection & Observation</h4>
        <div class="overflow-auto rounded-md border">
            <table class="w-full text-left border-collapse">
                <thead class="bg-gray-100">
                <tr>
                    <th class="px-4 py-2">Type</th>
                    <th class="px-4 py-2">Time</th>
                    <th class="px-4 py-2">Date</th>
                    <th class="px-4 py-2">Agency</th>
                    <th class="px-4 py-2">Corrections Needed</th>
                    <th class="px-4 py-2">Status</th>
                    <th class="px-4 py-2">Notes</th>
                    <th class="px-4 py-2">Assigned To</th>

                </tr>
                </thead>
                <tbody>
                @foreach($dailyLog['inspections'] as $inspection)
                <tr class="border-t">
                    <td class="px-4 py-2">{{ $inspection['inspection_type'] }}</td>
                    <td class="px-4 py-2">{{ $inspection['time'] }}</td>
                    <td class="px-4 py-2">{{ $inspection['date'] }}</td>
                    <td class="px-4 py-2">{{ $inspection['agency'] }}</td>
                    <td class="px-4 py-2">{{ $inspection['corrections_needed'] }}</td>
                    <td class="px-4 py-2">{{ $inspection['status'] }}</td>
                    <td class="px-4 py-2">{{ $inspection['notes'] }}</td>
					<td class="px-4 py-2">
                        @if(isset($inspection['assigned_to_list']))
						@foreach($inspection['assigned_to_list'] as $employee)

                                {{ $employee['name'] }},
                            @endforeach
                        @else
                            N/A
                        @endif
                    </td>
                </tr>
                @endforeach
                </tbody>
            </table>
        </div>

        <h4 class="font-extrabold text-gray-900 uppercase tracking-wide mt-8 mb-3 ml-1">Inspection Attachments</h4>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @if(isset($dailyLog['inspectionAttachments']) && is_array($dailyLog['inspectionAttachments']))
            @foreach($dailyLog['inspectionAttachments'] as $attachment)
            <div class="bg-gray-100 p-4 rounded-lg shadow-md">
                <img src="{{ $attachment['image'] }}" alt="Image 1" class="w-full h-auto rounded-lg">
                <p class="mt-4 text-gray-500 font-semibold ml-1.5">{{ $attachment['name'] }}</p>
                <div class="flex items-center text-sm text-gray-500 mt-2 space-x-2 ml-1">
                    <div class="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                             class="size-4">
                            <path fill-rule="evenodd"
                                  d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                                  clip-rule="evenodd"/>
                        </svg>
                        <span class="ml-2 mr-2">{{ $attachment['uploadedBy'] }}</span>
                    </div>
                    <div class="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                             class="size-4">
                            <path fill-rule="evenodd"
                                  d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z"
                                  clip-rule="evenodd"/>
                        </svg>
                        <span class="ml-2">{{ $attachment['uploadedAt'] }}</span>
                    </div>
                </div>
            </div>
            @endforeach
            @else
                <tr class="border-t">
                    <td colspan="5" class="px-4 py-2 text-center text-gray-500">No inspection attachments available</td>
                </tr>
            @endif
        </div>
    </section>
    @endif



    <!--    INCIDENTS    -->
	@if(isset($dailyLog['incidents']) && count($dailyLog['incidents']) > 0)
    <section class="my-12">
        <h4 class="font-extrabold text-gray-900 uppercase tracking-wide my-3 ml-1">Incidents</h4>
        <div class="overflow-auto rounded-md border">
            <table class="w-full text-left border-collapse">
                <thead class="bg-gray-100">
                <tr>
                    <th class="px-4 py-2">Incident Name</th>
                    <th class="px-4 py-2">Status</th>
                    <th class="px-4 py-2">Employee</th>
                    <th class="px-4 py-2">Incident Date</th>
                    <th class="px-4 py-2">Incident Time</th>
                    <th class="px-4 py-2">Location</th>
                    <th class="px-4 py-2">Illness / Injury</th>
                    <th class="px-4 py-2">Incident Outcome</th>
                </tr>
                </thead>
                <tbody>

                @foreach($dailyLog['incidents'] as $incident)
                <tr class="border-t">
                    <td class="px-4 py-2">{{ $incident['incidentName'] ?? 'N/A' }}</td>
                    <td class="px-4 py-2">{{ $incident['status'] ?? 'N/A' }}</td>
                    <td class="px-4 py-2">
                        @if(isset($incident['employeeList']))
						@foreach($incident['employeeList'] as $employee)

                                {{ $employee['name'] }},
                            @endforeach
                        @else
                            N/A
                        @endif
                    </td>
                    <td class="px-4 py-2">{{ $incident['incidentDate'] ?? 'N/A' }}</td>
                    <td class="px-4 py-2">{{ $incident['incidentTime'] ?? 'N/A' }}</td>
                    <td class="px-4 py-2">{{ $incident['incidentLocation'] ?? 'N/A' }}</td>
                    <td class="px-4 py-2">{{ $incident['illnessInjuryType'] ?? 'N/A' }}</td>
                    <td class="px-4 py-2">{{ $incident['injuryDescription'] ?? 'N/A' }}</td>
                </tr>
                @endforeach
                </tbody>
            </table>
        </div>

        <h4 class="font-extrabold text-gray-900 uppercase tracking-wide mt-8 mb-3 ml-1">Incident Attachments</h4>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
			@if(is_array(json_decode($dailyLog['incidentAttachments'], true)))
            @foreach(json_decode($dailyLog['incidentAttachments'], true) as $attachment)
			@foreach($attachment['attachments'] as $file)
			<div class="bg-gray-100 p-4 rounded-lg shadow-md">
                <img src="{{ $file['preview_url'] }}" alt="Image 1" class="w-full h-auto rounded-lg">
                {{-- <p class="mt-4 text-gray-500 font-semibold ml-1.5">{{ $file['name'] }}</p> --}}
                <div class="flex items-center text-sm text-gray-500 mt-2 space-x-2 ml-1">
                    <div class="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                             class="size-4">
                            <path fill-rule="evenodd"
                                  d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                                  clip-rule="evenodd"/>
                        </svg>
                        <span class="ml-2 mr-2">{{ $attachment['creator']['name'] }}</span>
                    </div>
                    <div class="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                             class="size-4">
                            <path fill-rule="evenodd"
                                  d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z"
                                  clip-rule="evenodd"/>
                        </svg>
                        <span class="ml-2">{{ $attachment['created_at'] }}</span>
                    </div>
                </div>
            </div>
            @endforeach
            @endforeach
            @else
                <tr class="border-t">
                    <td colspan="5" class="px-4 py-2 text-center text-gray-500">No incident attachments available</td>
                </tr>
            @endif
        </div>
    </section>
	@endif



    <!--    ISSUES & CONCERNS    -->
	@if(isset($dailyLog['issuesAndConcerns']) && count($dailyLog['issuesAndConcerns']) > 0)
    <section class="my-12">
        <h4 class="font-extrabold text-gray-900 uppercase tracking-wide my-3 ml-1">Issues & Concerns</h4>
        <div class="overflow-auto rounded-md border">
            <table class="w-full text-left border-collapse">
                <thead class="bg-gray-100">
                <tr>
                    <th class="px-4 py-2">Category</th>
                    <th class="px-4 py-2">Issue Type</th>
                    <th class="px-4 py-2">Assigned To</th>
                    <th class="px-4 py-2">Description</th>
                </tr>
                </thead>
                <tbody>
                @if(isset($dailyLog['issuesAndConcerns']))
                @foreach($dailyLog['issuesAndConcerns'] as $issue)
                <tr class="border-t">
                    <td class="px-4 py-2">{{ $issue['category'] }}</td>
                    <td class="px-4 py-2">{{ $issue['issueType'] }}</td>
                    <td class="px-4 py-2">{{ $issue['assignedTo'] }}</td>
                    <td class="px-4 py-2">{{ $issue['description'] }}</td>
                </tr>
                @endforeach
                @else
                <tr class="border-t">
                    <td colspan="4" class="px-4 py-2 text-center text-gray-500">No issues or concerns found</td>
                </tr>
                @endif
                </tbody>
            </table>
        </div>

        <h4 class="font-extrabold text-gray-900 uppercase tracking-wide mt-8 mb-3 ml-1">Issue & Concern Attachments</h4>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @if(isset($dailyLog['issueAttachments']) && is_array($dailyLog['issueAttachments']))
			@foreach($dailyLog['issueAttachments'] as $attachment)
            <div class="bg-gray-100 p-4 rounded-lg shadow-md">
                <img src="{{ $attachment['image'] }}" alt="Image 1" class="w-full h-auto rounded-lg">
                <p class="mt-4 text-gray-500 font-semibold ml-1.5">{{ $attachment['name'] }}</p>
                <div class="flex items-center text-sm text-gray-500 mt-2 space-x-2 ml-1">
                    <div class="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                             class="size-4">
                            <path fill-rule="evenodd"
                                  d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                                  clip-rule="evenodd"/>
                        </svg>
                        <span class="ml-2 mr-2">{{ $attachment['uploadedBy'] }}</span>
                    </div>
                    <div class="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                             class="size-4">
                            <path fill-rule="evenodd"
                                  d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z"
                                  clip-rule="evenodd"/>
                        </svg>
                        <span class="ml-2">{{ $attachment['uploadedAt'] }}</span>
                    </div>
                </div>
            </div>
            @endforeach
			@else
				<tr class="border-t">
					<td colspan="5" class="px-4 py-2 text-center text-gray-500">No issue attachments available</td>
				</tr>
			@endif
        </div>
    </section>
	@endif


    <!--    SURVEY    -->
	@if(isset($dailyLog['survey']) && count($dailyLog['survey']) > 0)
    <section class="my-12">
        <h4 class="font-extrabold text-gray-900 uppercase tracking-wide my-3 ml-1">Survey</h4>
        <div class="overflow-auto rounded-md border">
            <table class="w-full text-left border-collapse">
                <thead class="bg-gray-100">
                <tr>
                    <th class="px-4 py-2">Question</th>
                    <th class="px-4 py-2">Answer</th>
                    <th class="px-4 py-2">Description</th>
                </tr>
                </thead>
                <tbody>
					@if(isset($dailyLog['survey']))
                @foreach($dailyLog['survey'] as $question)
                <tr class="border-t">
                    <td class="px-4 py-2">{{ $question['question'] }}</td>
                    <td class="px-4 py-2">{{ $question['answer'] }}</td>
                    <td class="px-4 py-2">{{ $question['description'] }}</td>
                </tr>
                @endforeach
                @else
                <tr class="border-t">
                    <td colspan="3" class="px-4 py-2 text-center text-gray-500">No survey questions found</td>
                </tr>
                @endif
                </tbody>
            </table>
        </div>

        <h4 class="font-extrabold text-gray-900 uppercase tracking-wide mt-8 mb-3 ml-1">Survey Attachments</h4>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
			@if(is_array(json_decode($dailyLog['surveyAttachments'], true)))
            @foreach(json_decode($dailyLog['surveyAttachments'], true) as $attachment)
            <div class="bg-gray-100 p-4 rounded-lg shadow-md">
                <img src="{{ $attachment['preview_url'] }}" alt="Image 1" class="w-auto max-w-[200px] max-h-[200px] h-auto rounded-lg">
                <p class="mt-4 text-gray-500 font-semibold ml-1.5">{{ $attachment['file_name'] }}</p>
                <div class="flex items-center text-sm text-gray-500 mt-2 space-x-2 ml-1">
                    <div class="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                             class="size-4">
                            <path fill-rule="evenodd"
                                  d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                                  clip-rule="evenodd"/>
                        </svg>
                        <span class="ml-2 mr-2">{{ $attachment['creator']['name'] }}</span>
                    </div>
                    <div class="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                             class="size-4">
                            <path fill-rule="evenodd"
                                  d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z"
                                  clip-rule="evenodd"/>
                        </svg>
                        <span class="ml-2">{{ $attachment['created_at'] }}</span>
                    </div>
                </div>
            </div>
            @endforeach
            @else
                <tr class="border-t">
                    <td colspan="5" class="px-4 py-2 text-center text-gray-500">No survey attachments available</td>
                </tr>
            @endif
        </div>
    </section>
	@endif
</div>
</body>
</html>
