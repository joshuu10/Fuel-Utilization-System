<?php

namespace App\Mail;

use App\Models\FuelOrder;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class FuelOrderNotification extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public FuelOrder $fuelOrder
    ) {
    }

    public function build()
    {
        $trip = $this->fuelOrder->trip;
        $driver = $trip->driver;
        $truck = $trip->truck;
        $route = $trip->route;
        $fuelPoint = $this->fuelOrder->fuelPoint;

        return $this->subject('Fuel Order Assignment - ' . $truck->plate_no)
            ->view('emails.fuel-order-notification')
            ->with([
                'truck' => $truck,
                'driver' => $driver,
                'route' => $route,
                'fuelPoint' => $fuelPoint,
                'fuelOrder' => $this->fuelOrder,
                'trip' => $trip,
            ]);
    }
}
