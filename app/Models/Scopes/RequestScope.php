<?php

namespace App\Models\Scopes;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;
use Illuminate\Support\Facades\Auth;

class RequestScope implements Scope {
	/**
	 * Apply the scope to a given Eloquent query builder.
	 */
	public function apply(Builder $builder, Model $model): void {
		$user = Auth::user();
		if ($user && $user->name !== 'Admin') {
			$builder->whereHas('project', function ($query) use ($user) {
				$query
					->whereHas('users', function ($subQuery) use ($user) {
						$subQuery->where('users.id', $user->id);
					})
					->orWhere('created_by', $user->id);
			});
		}
	}
}
