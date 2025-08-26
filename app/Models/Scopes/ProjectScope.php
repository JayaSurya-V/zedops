<?php

namespace App\Models\Scopes;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;

class ProjectScope implements Scope {
    /**
     * Apply the scope to a given Eloquent query builder.
     */
    public function apply(Builder $builder, Model $model): void {
        if (auth()->check() && auth()->user()->name !== 'Admin') {

            $builder->where(function($query) {
                $query->whereHas('users', function ($subQuery) {
                    $subQuery->where('users.id', auth()->id());
                })
                ->orWhere('created_by', auth()->id());
            });
        }
    }
}
