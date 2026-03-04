<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TripUpdate extends Model
{
    use HasFactory;

    protected $fillable = [
        'trip_id',
        'update_type',
        'message',
        'lat',
        'lng',
        'created_by_user_id',
    ];

    public function trip()
    {
        return $this->belongsTo(Trip::class);
    }

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }
}

