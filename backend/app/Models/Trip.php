<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Trip extends Model
{
    use HasFactory;

    protected $fillable = [
        'truck_id',
        'driver_id',
        'route_id',
        'assigned_by_distribution_user_id',
        'load_type',
        'distance_km_snapshot',
        'rate_l_per_km_snapshot',
        'fuel_required_liters',
        'status',
        'assigned_at',
        'started_at',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'assigned_at' => 'datetime',
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    public function truck()
    {
        return $this->belongsTo(Truck::class);
    }

    public function driver()
    {
        return $this->belongsTo(Driver::class);
    }

    public function route()
    {
        return $this->belongsTo(Route::class);
    }

    public function assignedBy()
    {
        return $this->belongsTo(User::class, 'assigned_by_distribution_user_id');
    }

    public function fuelOrder()
    {
        return $this->hasOne(FuelOrder::class);
    }

    public function updates()
    {
        return $this->hasMany(TripUpdate::class);
    }

    public function fuelPurchase()
    {
        return $this->hasOneThrough(FuelPurchase::class, FuelOrder::class);
    }

    public function routeChanges()
    {
        return $this->hasMany(RouteChange::class);
    }

    public function pendingRouteChange()
    {
        return $this->hasOne(RouteChange::class)->where('status', 'PENDING');
    }
}

