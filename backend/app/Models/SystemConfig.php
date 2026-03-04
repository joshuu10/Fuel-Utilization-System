<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SystemConfig extends Model
{
    use HasFactory;

    protected $fillable = [
        'key',
        'value',
        'type',
        'description',
    ];

    public static function get(string $key, $default = null)
    {
        $config = static::where('key', $key)->first();
        
        if (!$config) {
            return $default;
        }

        return match ($config->type) {
            'number' => (float) $config->value,
            'boolean' => filter_var($config->value, FILTER_VALIDATE_BOOLEAN),
            'json' => json_decode($config->value, true),
            default => $config->value,
        };
    }

    public static function set(string $key, $value, string $type = 'string', ?string $description = null): self
    {
        $config = static::firstOrNew(['key' => $key]);
        
        $config->value = match ($type) {
            'json' => json_encode($value),
            default => (string) $value,
        };
        
        $config->type = $type;
        
        if ($description) {
            $config->description = $description;
        }
        
        $config->save();
        
        return $config;
    }
}
