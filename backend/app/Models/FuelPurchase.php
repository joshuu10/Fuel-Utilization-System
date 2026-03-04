<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FuelPurchase extends Model
{
    use HasFactory;

    protected $fillable = [
        'fuel_order_id',
        'liters_purchased',
        'price_per_liter',
        'total_cost',
        'purchased_at',
        'recorded_by_records_user_id',
        'receipt_ref',
        'is_exception',
        'exception_type',
        'exception_notes',
    ];

    protected function casts(): array
    {
        return [
            'purchased_at' => 'datetime',
        ];
    }

    public function fuelOrder()
    {
        return $this->belongsTo(FuelOrder::class);
    }

    public function recordedBy()
    {
        return $this->belongsTo(User::class, 'recorded_by_records_user_id');
    }

    public function getVarianceAttribute(): float
    {
        return $this->liters_purchased - $this->fuelOrder->liters_authorized;
    }

    public function getVariancePercentAttribute(): float
    {
        if ($this->fuelOrder->liters_authorized == 0) {
            return 0;
        }
        return (($this->liters_purchased - $this->fuelOrder->liters_authorized) / $this->fuelOrder->liters_authorized) * 100;
    }
}

