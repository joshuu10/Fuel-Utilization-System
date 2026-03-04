<?php

namespace App\Jobs;

use App\Models\OutboxMessage;
use App\Notifications\WhatsAppProvider;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class SendWhatsAppNotification implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(
        public string $to,
        public string $message,
        public ?int $outboxMessageId = null
    ) {
    }

    public function handle(WhatsAppProvider $whatsappProvider): void
    {
        try {
            $result = $whatsappProvider->send($this->to, $this->message);

            if ($this->outboxMessageId) {
                OutboxMessage::where('id', $this->outboxMessageId)->update([
                    'status' => $result ? 'SENT' : 'FAILED',
                    'sent_at' => $result ? now() : null,
                ]);
            } else {
                OutboxMessage::create([
                    'channel' => 'WHATSAPP',
                    'to' => $this->to,
                    'message' => $this->message,
                    'status' => $result ? 'SENT' : 'FAILED',
                    'sent_at' => $result ? now() : null,
                ]);
            }
        } catch (\Exception $e) {
            Log::error('WhatsApp notification job failed', [
                'to' => $this->to,
                'error' => $e->getMessage(),
            ]);

            if ($this->outboxMessageId) {
                OutboxMessage::where('id', $this->outboxMessageId)->update([
                    'status' => 'FAILED',
                    'error' => $e->getMessage(),
                ]);
            } else {
                OutboxMessage::create([
                    'channel' => 'WHATSAPP',
                    'to' => $this->to,
                    'message' => $this->message,
                    'status' => 'FAILED',
                    'error' => $e->getMessage(),
                ]);
            }

            throw $e;
        }
    }

    public function failed(\Throwable $exception): void
    {
        if ($this->outboxMessageId) {
            OutboxMessage::where('id', $this->outboxMessageId)->update([
                'status' => 'FAILED',
                'error' => $exception->getMessage(),
            ]);
        }
    }
}
