<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Admin
        User::create([
            'name' => 'Admin User',
            'phone' => '1234567890',
            'email' => 'admin@fuelutil.com',
            'password' => Hash::make('password'),
            'role' => 'ADMIN',
        ]);

        // Distribution
        User::create([
            'name' => 'Distribution Manager',
            'phone' => '1234567891',
            'email' => 'distribution@fuelutil.com',
            'password' => Hash::make('password'),
            'role' => 'DISTRIBUTION',
        ]);

        // Logistics
        User::create([
            'name' => 'Logistics Coordinator',
            'phone' => '1234567892',
            'email' => 'logistics@fuelutil.com',
            'password' => Hash::make('password'),
            'role' => 'LOGISTICS',
        ]);

        // Records
        User::create([
            'name' => 'Records Officer',
            'phone' => '1234567893',
            'email' => 'records@fuelutil.com',
            'password' => Hash::make('password'),
            'role' => 'RECORDS',
        ]);

        // Drivers
        User::create([
            'name' => 'Driver One',
            'phone' => '1234567894',
            'email' => 'driver1@fuelutil.com',
            'password' => Hash::make('password'),
            'role' => 'DRIVER',
        ]);

        User::create([
            'name' => 'Driver Two',
            'phone' => '1234567895',
            'email' => 'driver2@fuelutil.com',
            'password' => Hash::make('password'),
            'role' => 'DRIVER',
        ]);
    }
}

