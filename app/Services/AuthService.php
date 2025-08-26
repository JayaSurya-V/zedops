<?php

namespace App\Services;

use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class AuthService
{
    public function handleResetUserPassword(array $request) {
;
        $this->validateUserData($request);
        return $this->updateUserPassword($request);
    }

    protected function validateUserData($data)
    {
        $validator = Validator::make($data, [
            'email' => 'required|email',
            'password' => 'required|confirmed|min:8',
            'token' => 'required'
        ]);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }
    }

    public function updateUserPassword($data){
        $userData = [
            'email' => $data['email'],
            'password' => $data['password'],
            'password_confirmation' => $data['password_confirmation'],
            'token' => $data['token']
        ];
        $status = Password::reset($userData, function ($user, $password) {
                $user->forceFill([
                    'password' => Hash::make($password),
                ])->save();
            }
        );
        if ($status === Password::PASSWORD_RESET) {
            return 'Password reset successfully';
        } else {
           abort(422, 'error occurred in password reset');
        };

    }
}
