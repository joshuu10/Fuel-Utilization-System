<?php

namespace App\Notifications;

use Illuminate\Support\Facades\Log;

class SmsProvider
{
    public function send(string $to, string $message): bool
    {
        $accountSid = config('services.twilio.account_sid');
        $authToken = config('services.twilio.auth_token');
        $fromNumber = config('services.twilio.from');

        // If Twilio credentials are configured, use Twilio
        if ($accountSid && $authToken && $fromNumber) {
            try {
                $client = new \Twilio\Rest\Client($accountSid, $authToken);
                
                $client->messages->create(
                    $to,
                    [
                        'from' => $fromNumber,
                        'body' => $message,
                    ]
                );

                Log::info('SMS sent via Twilio', [
                    'to' => $to,
                    'from' => $fromNumber,
                ]);

                return true;
            } catch (\Exception $e) {
                Log::error('Twilio SMS failed', [
                    'to' => $to,
                    'error' => $e->getMessage(),
                ]);

                return false;
            }
        }

        // Fallback to stub/logging
        Log::info('SMS sent (stub mode - Twilio not configured)', [
            'to' => $to,
            'message' => $message,
            'provider' => 'stub',
        ]);

        // Simulate success for demo
        return true;
    }
}

