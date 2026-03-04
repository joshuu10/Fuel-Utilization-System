<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RouteChange extends Model
{
    use HasFactory;

    protected $fillable = [
        'trip_id',
        'old_route_id',
        'new_route_id',
        'requested_by_user_id',
        'approved_by_user_id',
        'reason',
        'priority',
        'status',
        'old_distance_km',
        'old_rate_l_per_km',
        'old_fuel_required_liters',
        'new_distance_km',
        'new_rate_l_per_km',
        'new_fuel_required_liters',
        'rejection_reason',
        'requested_at',
        'approved_at',
    ];

    protected function casts(): array
    {
        return [
            'requested_at' => 'datetime',
            'approved_at' => 'datetime',
        ];
    }

    public function trip()
    {
        return $this->belongsTo(Trip::class);
    }

    public function oldRoute()
    {
        return $this->belongsTo(Route::class, 'old_route_id');
    }

    public function newRoute()
    {
        return $this->belongsTo(Route::class, 'new_route_id');
    }

    public function requestedBy()
    {
        return $this->belongsTo(User::class, 'requested_by_user_id');
    }

    public function approvedBy()
    {
        return $this->belongsTo(User::class, 'approved_by_user_id');
    }

    public function isPending(): bool
    {
        return $this->status === 'PENDING';
    }

    public function isApproved(): bool
    {
        return $this->status === 'APPROVED';
    }

    public function isRejected(): bool
    {
        return $this->status === 'REJECTED';
    }
}
