<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Route extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'point_a_name',
        'point_a_lat',
        'point_a_lng',
        'point_b_name',
        'point_b_lat',
        'point_b_lng',
        'distance_km',
    ];

    public function trips()
    {
        return $this->hasMany(Trip::class);
    }
}

