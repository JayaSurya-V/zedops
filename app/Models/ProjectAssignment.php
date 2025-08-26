<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\Permission\Models\Role;

class ProjectAssignment extends Model
{
	//
	protected $fillable = ['project_id', 'user_id'];

	public function project()
	{
		return $this->belongsTo(Project::class);
	}
	public function user()
	{
		return $this->belongsTo(User::class)->with('roles:id,name');
	}
}
