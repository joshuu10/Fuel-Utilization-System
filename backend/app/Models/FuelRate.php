<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FuelRate extends Model
{
    use HasFactory;

    protected $fillable = [
        'with_load_rate_l_per_km',
        'without_load_rate_l_per_km',
        'effective_from',
        'active',
    ];

    protected function casts(): array
    {
        return [
            'effective_from' => 'datetime',
            'active' => 'boolean',
        ];
    }

    public function scopeActive($query)
    {
        return $query->where('active', true);
    }

    public static function getActiveRate(): ?self
    {
        return static::where('active', true)
            ->orderBy('effective_from', 'desc')
            ->first();
    }
}

