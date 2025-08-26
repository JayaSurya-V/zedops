<?php

use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('users.{id}', function (User $user, $id) {
	$check = (int) $user->id === (int) $id;
	if ($check) {
		return true;
	}
	return false;
});
