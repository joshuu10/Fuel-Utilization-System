<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTripRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isDistribution();
    }

    public function rules(): array
    {
        return [
            'truck_id' => 'required|exists:trucks,id',
            'driver_id' => 'required|exists:drivers,id',
            'route_id' => 'required|exists:routes,id',
            'load_type' => 'required|in:WITH_LOAD,WITHOUT_LOAD',
        ];
    }
}

