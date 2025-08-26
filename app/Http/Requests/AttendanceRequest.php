<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use App\Models\AttendanceRecord;

class AttendanceRequest extends FormRequest {
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array {
        $today = now()->format('Y-m-d');
        $userId = Auth::id();

        return [
            'status' => [
                'required',
                'string',
                'in:pending,present,absent,late,half_day,leave,off_site',
                function ($attribute, $value, $fail) use ($today, $userId) {
                    $existingAttendance = AttendanceRecord::where('user_id', $userId)
                        ->whereDate('check_in', $today)
                        ->exists();

                    if ($existingAttendance) {
                        $fail('You have already logged attendance for today.');
                    }
                },
            ],
            'check_in' => [
                'required',
                'date_format:Y-m-d\TH:i',
                function ($attribute, $value, $fail) use ($today) {
                    $checkInDate = date('Y-m-d', strtotime($value));
                    if ($checkInDate !== $today) {
                        $fail('Check-in date must be today.');
                    }
                },
            ],
            'check_out' => [
                'nullable',
                'date_format:Y-m-d\TH:i',
                function ($attribute, $value, $fail) use ($today) {
                    if ($value) {
                        $checkOutDate = date('Y-m-d', strtotime($value));
                        if ($checkOutDate !== $today) {
                            $fail('Check-out date must be today.');
                        }

                        $checkIn = strtotime($this->check_in);
                        $checkOut = strtotime($value);

                        if ($checkIn === $checkOut) {
                            $fail('Check-out time cannot be the same as check-in time.');
                        }

                        if ($checkOut < $checkIn) {
                            $fail('Check-out time must be after check-in time.');
                        }
                    }
                },
            ],
            'location_check_in' => 'nullable|string',
            'location_check_out' => 'nullable|string',
            'notes' => 'nullable|string',
        ];
    }
}
