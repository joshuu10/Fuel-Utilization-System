<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\SendSmsNotification;
use App\Jobs\SendWhatsAppNotification;
use App\Models\OutboxMessage;
use Illuminate\Http\Request;

class OutboxController extends Controller
{
    public function index(Request $request)
    {
        $query = OutboxMessage::query();

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('channel')) {
            $query->where('channel', $request->channel);
        }

        if ($request->has('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->has('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        return response()->json($query->orderBy('created_at', 'desc')->paginate(15));
    }

    public function show(OutboxMessage $outboxMessage)
    {
        return response()->json($outboxMessage);
    }

    public function retry(OutboxMessage $outboxMessage)
    {
        if (!in_array($outboxMessage->status, ['FAILED', 'QUEUED'])) {
            return response()->json([
                'message' => 'Only failed or queued messages can be retried'
            ], 422);
        }

        $outboxMessage->update([
            'status' => 'QUEUED',
            'error' => null,
        ]);

        if ($outboxMessage->channel === 'SMS') {
            SendSmsNotification::dispatch($outboxMessage->to, $outboxMessage->message, $outboxMessage->id);
        } else {
            SendWhatsAppNotification::dispatch($outboxMessage->to, $outboxMessage->message, $outboxMessage->id);
        }

        return response()->json([
            'message' => 'Message queued for retry',
            'outbox_message' => $outboxMessage->fresh(),
        ]);
    }
}
