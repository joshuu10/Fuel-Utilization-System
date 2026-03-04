<?php

namespace App\Notifications;

use Illuminate\Support\Facades\Log;

class WhatsAppProvider
{
    public function send(string $to, string $message): bool
    {
        $apiUrl = config('services.whatsapp.api_url');
        $apiToken = config('services.whatsapp.api_token');

        // If WhatsApp Business API credentials are configured, use them
        if ($apiUrl && $apiToken) {
            try {
                $client = new \GuzzleHttp\Client();
                
                $response = $client->post($apiUrl, [
                    'headers' => [
                        'Authorization' => 'Bearer ' . $apiToken,
                        'Content-Type' => 'application/json',
                    ],
                    'json' => [
                        'to' => $to,
                        'message' => $message,
                    ],
                ]);

                if ($response->getStatusCode() === 200) {
                    Log::info('WhatsApp sent via Business API', [
                        'to' => $to,
                    ]);

                    return true;
                }

                return false;
            } catch (\Exception $e) {
                Log::error('WhatsApp Business API failed', [
                    'to' => $to,
                    'error' => $e->getMessage(),
                ]);

                return false;
            }
        }

        // Fallback to stub/logging
        Log::info('WhatsApp sent (stub mode - WhatsApp Business API not configured)', [
            'to' => $to,
            'message' => $message,
            'provider' => 'stub',
        ]);

        // Simulate success for demo
        return true;
    }
}

