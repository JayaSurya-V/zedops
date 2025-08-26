<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Company extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'email',
        'name',
        'subscription_status',
        'plan_id',
        'phone',
        'address',
        'city',
        'country_state',
        'zip',
        'website',
        'logo',
        'header_image',
        'industry_type'
    ];

    public function users()
    {
        return $this->hasMany(User::class);
    }
}
