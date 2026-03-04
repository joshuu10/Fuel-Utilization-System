<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Driver;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class DriverController extends Controller
{
    public function index(Request $request)
    {
        $query = Driver::with('user');

        if ($request->has('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('phone', 'like', '%' . $request->search . '%')
                  ->orWhere('license_no', 'like', '%' . $request->search . '%');
            });
        }

        return response()->json($query->paginate(15));
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'phone' => [
                'required',
                'string',
                'unique:drivers,phone',
                // Allow phone if it exists for DRIVER role, but not for other roles
                function ($attribute, $value, $fail) {
                    $existingUser = User::where('phone', $value)
                        ->where('role', '!=', 'DRIVER')
                        ->first();
                    if ($existingUser) {
                        $fail('This phone number is already registered to a non-driver user.');
                    }
                },
            ],
            'license_no' => 'required|string|unique:drivers,license_no',
            'whatsapp_number' => 'nullable|string',
            'email' => 'nullable|email|unique:users,email',
            'password' => 'nullable|string|min:8',
            'user_id' => 'nullable|exists:users,id',
        ]);

        // If user_id is provided, use existing user
        if ($request->has('user_id') && $request->user_id) {
            $user = User::findOrFail($request->user_id);
            
            // Ensure user has DRIVER role
            if ($user->role !== 'DRIVER') {
                $user->update(['role' => 'DRIVER']);
            }
            
            $driver = Driver::create([
                'name' => $request->name,
                'phone' => $request->phone,
                'license_no' => $request->license_no,
                'whatsapp_number' => $request->whatsapp_number,
                'user_id' => $user->id,
            ]);
        } else {
            // Check if user with this phone and DRIVER role already exists
            $user = User::where('phone', $request->phone)
                ->where('role', 'DRIVER')
                ->first();

            if (!$user) {
                // Create new user with DRIVER role
                $user = User::create([
                    'name' => $request->name,
                    'phone' => $request->phone,
                    'email' => $request->email ?? null,
                    'password' => Hash::make($request->password ?? 'password'), // Default password
                    'role' => 'DRIVER',
                ]);
            } else {
                // Update existing user if email/password provided
                $updateData = ['name' => $request->name];
                if ($request->has('email') && $request->email) {
                    $updateData['email'] = $request->email;
                }
                if ($request->has('password') && $request->password) {
                    $updateData['password'] = Hash::make($request->password);
                }
                $user->update($updateData);
            }

            // Create driver linked to the user
            $driver = Driver::create([
                'name' => $request->name,
                'phone' => $request->phone,
                'license_no' => $request->license_no,
                'whatsapp_number' => $request->whatsapp_number,
                'user_id' => $user->id,
            ]);
        }

        return response()->json($driver->load('user'), 201);
    }

    public function show(Driver $driver)
    {
        return response()->json($driver->load(['user', 'trips']));
    }

    public function update(Request $request, Driver $driver)
    {
        $request->validate([
            'name' => 'sometimes|string',
            'phone' => [
                'sometimes',
                'string',
                'unique:drivers,phone,' . $driver->id,
                // Allow phone if it exists for DRIVER role (or same user), but not for other roles
                function ($attribute, $value, $fail) use ($driver) {
                    $existingUser = User::where('phone', $value)
                        ->where('role', '!=', 'DRIVER')
                        ->when($driver->user_id, function ($query) use ($driver) {
                            return $query->where('id', '!=', $driver->user_id);
                        })
                        ->first();
                    if ($existingUser) {
                        $fail('This phone number is already registered to a non-driver user.');
                    }
                },
            ],
            'license_no' => 'sometimes|string|unique:drivers,license_no,' . $driver->id,
            'whatsapp_number' => 'nullable|string',
            'email' => 'nullable|email|unique:users,email,' . ($driver->user_id ?? 'NULL'),
            'password' => 'nullable|string|min:8',
            'user_id' => 'nullable|exists:users,id',
        ]);

        // Update driver
        $driver->update($request->only(['name', 'phone', 'license_no', 'whatsapp_number']));

        // Update associated user if exists
        if ($driver->user) {
            $userData = [];
            
            if ($request->has('name')) {
                $userData['name'] = $request->name;
            }
            
            if ($request->has('phone')) {
                $userData['phone'] = $request->phone;
            }
            
            if ($request->has('email')) {
                $userData['email'] = $request->email;
            }
            
            if ($request->has('password') && $request->password) {
                $userData['password'] = Hash::make($request->password);
            }
            
            // Ensure user has DRIVER role
            $userData['role'] = 'DRIVER';
            
            $driver->user->update($userData);
        } elseif ($request->has('user_id') && $request->user_id) {
            // Link to existing user
            $user = User::findOrFail($request->user_id);
            $user->update(['role' => 'DRIVER']);
            $driver->update(['user_id' => $user->id]);
        } else {
            // Create user if driver doesn't have one
            $user = User::create([
                'name' => $driver->name,
                'phone' => $driver->phone,
                'email' => $request->email ?? null,
                'password' => Hash::make($request->password ?? 'password'),
                'role' => 'DRIVER',
            ]);
            $driver->update(['user_id' => $user->id]);
        }

        return response()->json($driver->load('user'));
    }

    public function destroy(Driver $driver)
    {
        if ($driver->trips()->exists()) {
            return response()->json(['message' => 'Cannot delete driver with existing trips'], 422);
        }

        $userId = $driver->user_id;
        $driver->delete();

        // Optionally delete the associated user (uncomment if you want to delete user too)
        // if ($userId) {
        //     User::where('id', $userId)->where('role', 'DRIVER')->delete();
        // }

        return response()->json(['message' => 'Driver deleted successfully']);
    }
}

