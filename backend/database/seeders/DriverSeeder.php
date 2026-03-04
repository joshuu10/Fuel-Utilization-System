<?php

namespace Database\Seeders;

use App\Models\Driver;
use App\Models\User;
use Illuminate\Database\Seeder;

class DriverSeeder extends Seeder
{
    public function run(): void
    {
        $driverUsers = User::where('role', 'DRIVER')->get();

        foreach ($driverUsers as $index => $user) {
            Driver::create([
                'name' => $user->name,
                'phone' => $user->phone,
                'license_no' => 'LIC' . str_pad($index + 1, 6, '0', STR_PAD_LEFT),
                'whatsapp_number' => $user->phone,
                'user_id' => $user->id,
            ]);
        }

        // Additional drivers without user accounts
        Driver::create([
            'name' => 'John Doe',
            'phone' => '1234567896',
            'license_no' => 'LIC000003',
            'whatsapp_number' => '1234567896',
        ]);

        Driver::create([
            'name' => 'Jane Smith',
            'phone' => '1234567897',
            'license_no' => 'LIC000004',
            'whatsapp_number' => '1234567897',
        ]);
    }
}

