<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendEmailNotification implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(
        public string $to,
        public \Illuminate\Mail\Mailable $mailable
    ) {
    }

    public function handle(): void
    {
        try {
            Mail::to($this->to)->send($this->mailable);
            
            Log::info('Email notification sent', [
                'to' => $this->to,
            ]);
        } catch (\Exception $e) {
            Log::error('Email notification failed', [
                'to' => $this->to,
                'error' => $e->getMessage(),
            ]);

            throw $e;
        }
    }

    public function failed(\Throwable $exception): void
    {
        Log::error('Email notification job failed permanently', [
            'to' => $this->to,
            'error' => $exception->getMessage(),
        ]);
    }
}
