<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FuelPoint extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'type',
        'lat',
        'lng',
        'address',
        'email',
        'contact_phone',
        'description',
        'active',
    ];

    protected function casts(): array
    {
        return [
            'active' => 'boolean',
        ];
    }

    public function fuelOrders()
    {
        return $this->hasMany(FuelOrder::class);
    }

    public function scopeActive($query)
    {
        return $query->where('active', true);
    }
}

