<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Branch extends Model
{
    use HasFactory;

    protected $fillable = [
        'email',
        'name',
        'phone',
        'address',
        'city',
        'country_state',
        'zip',
        'branch_manager_id',
        'website',
        'industry_type'
    ];
}
