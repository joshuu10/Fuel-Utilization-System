<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Truck extends Model
{
    use HasFactory;

    protected $fillable = [
        'plate_no',
        'model',
        'current_lat',
        'current_lng',
        'current_location_text',
        'status',
    ];

    public function trips()
    {
        return $this->hasMany(Trip::class);
    }

    public function isFree(): bool
    {
        return $this->status === 'FREE';
    }

    public function isOnRoute(): bool
    {
        return $this->status === 'ON_ROUTE';
    }
}

