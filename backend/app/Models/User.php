<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'phone',
        'email',
        'password',
        'role',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function driver()
    {
        return $this->hasOne(Driver::class);
    }

    public function assignedTrips()
    {
        return $this->hasMany(Trip::class, 'assigned_by_distribution_user_id');
    }

    public function issuedFuelOrders()
    {
        return $this->hasMany(FuelOrder::class, 'issued_by_logistics_user_id');
    }

    public function recordedPurchases()
    {
        return $this->hasMany(FuelPurchase::class, 'recorded_by_records_user_id');
    }

    public function tripUpdates()
    {
        return $this->hasMany(TripUpdate::class, 'created_by_user_id');
    }

    public function isAdmin(): bool
    {
        return $this->role === 'ADMIN';
    }

    public function isDistribution(): bool
    {
        return $this->role === 'DISTRIBUTION';
    }

    public function isLogistics(): bool
    {
        return $this->role === 'LOGISTICS';
    }

    public function isRecords(): bool
    {
        return $this->role === 'RECORDS';
    }

    public function isDriver(): bool
    {
        return $this->role === 'DRIVER';
    }
}

