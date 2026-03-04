<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FuelOrder extends Model
{
    use HasFactory;

    protected $fillable = [
        'trip_id',
        'fuel_point_id',
        'liters_authorized',
        'issued_by_logistics_user_id',
        'status',
        'message_channel',
        'message_sent_at',
    ];

    protected function casts(): array
    {
        return [
            'message_sent_at' => 'datetime',
        ];
    }

    public function trip()
    {
        return $this->belongsTo(Trip::class);
    }

    public function fuelPoint()
    {
        return $this->belongsTo(FuelPoint::class);
    }

    public function issuedBy()
    {
        return $this->belongsTo(User::class, 'issued_by_logistics_user_id');
    }

    public function fuelPurchase()
    {
        return $this->hasOne(FuelPurchase::class);
    }
}

