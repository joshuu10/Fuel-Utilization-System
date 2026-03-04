<?php

namespace App\Mail;

use App\Models\RouteChange;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class RouteChangeNotification extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public RouteChange $routeChange,
        public string $action
    ) {
    }

    public function build()
    {
        $trip = $this->routeChange->trip;
        $truck = $trip->truck;

        $subject = "Route Change {$this->action} - Trip #{$trip->id}";

        return $this->subject($subject)
            ->view('emails.route-change-notification')
            ->with([
                'routeChange' => $this->routeChange,
                'trip' => $trip,
                'truck' => $truck,
                'action' => $this->action,
            ]);
    }
}
