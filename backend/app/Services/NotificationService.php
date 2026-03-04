<?php

namespace App\Services;

use App\Jobs\SendSmsNotification;
use App\Jobs\SendWhatsAppNotification;
use App\Models\OutboxMessage;
use App\Notifications\SmsProvider;
use App\Notifications\WhatsAppProvider;

class NotificationService
{
    protected SmsProvider $smsProvider;
    protected WhatsAppProvider $whatsappProvider;

    public function __construct(SmsProvider $smsProvider, WhatsAppProvider $whatsappProvider)
    {
        $this->smsProvider = $smsProvider;
        $this->whatsappProvider = $whatsappProvider;
    }

    public function sendSms(string $to, string $message): bool
    {
        // Create outbox message first
        $outbox = OutboxMessage::create([
            'channel' => 'SMS',
            'to' => $to,
            'message' => $message,
            'status' => 'QUEUED',
        ]);

        // Dispatch job
        SendSmsNotification::dispatch($to, $message, $outbox->id);

        return true;
    }

    public function sendWhatsApp(string $to, string $message): bool
    {
        // Create outbox message first
        $outbox = OutboxMessage::create([
            'channel' => 'WHATSAPP',
            'to' => $to,
            'message' => $message,
            'status' => 'QUEUED',
        ]);

        // Dispatch job
        SendWhatsAppNotification::dispatch($to, $message, $outbox->id);

        return true;
    }

    public function sendFuelOrderNotification($fuelOrder, string $channel = 'SMS'): bool
    {
        $trip = $fuelOrder->trip;
        $driver = $trip->driver;
        $truck = $trip->truck;
        $route = $trip->route;
        $fuelPoint = $fuelOrder->fuelPoint;

        $message = "Fuel Order Assignment\n\n";
        $message .= "Truck: {$truck->plate_no}\n";
        $message .= "Driver: {$driver->name}\n";
        $message .= "Route: {$route->point_a_name} → {$route->point_b_name}\n";
        $message .= "Load Type: {$trip->load_type}\n";
        $message .= "Fuel Station: {$fuelPoint->name}\n";
        $message .= "Location: {$fuelPoint->address}\n";
        $message .= "Liters to Fill: {$fuelOrder->liters_authorized}L\n";
        $message .= "\nPlease proceed to the fuel station and refuel as instructed.";

        $phone = $channel === 'WHATSAPP' && $driver->whatsapp_number 
            ? $driver->whatsapp_number 
            : $driver->phone;

        if ($channel === 'WHATSAPP') {
            return $this->sendWhatsApp($phone, $message);
        }

        return $this->sendSms($phone, $message);
    }

    public function sendRouteChangeNotification($routeChange, string $action): bool
    {
        $trip = $routeChange->trip;
        $driver = $trip->driver;
        $truck = $trip->truck;
        $oldRoute = $routeChange->oldRoute;
        $newRoute = $routeChange->newRoute;

        $message = "Route Change {$action}\n\n";
        $message .= "Truck: {$truck->plate_no}\n";
        $message .= "Driver: {$driver->name}\n";
        $message .= "Old Route: {$oldRoute->point_a_name} → {$oldRoute->point_b_name}\n";
        $message .= "New Route: {$newRoute->point_a_name} → {$newRoute->point_b_name}\n";
        $message .= "Reason: {$routeChange->reason}\n";
        $message .= "Priority: {$routeChange->priority}\n";

        if ($action === 'APPROVED') {
            $message .= "\nNew Fuel Required: {$routeChange->new_fuel_required_liters}L\n";
            $message .= "Please note the route change and updated fuel requirements.";
        } elseif ($action === 'REJECTED') {
            $message .= "\nRejection Reason: {$routeChange->rejection_reason}\n";
            $message .= "Please continue with the original route.";
        }

        // Send to driver
        $phone = $driver->phone;
        $this->sendSms($phone, $message);

        // Send email to logistics (if email available)
        $this->sendRouteChangeEmail($routeChange, $action);

        return true;
    }

    public function sendFuelOrderEmail($fuelOrder): bool
    {
        $fuelPoint = $fuelOrder->fuelPoint;
        
        // Send email to fuel station if email available
        if ($fuelPoint->email) {
            try {
                \App\Jobs\SendEmailNotification::dispatch(
                    $fuelPoint->email,
                    new \App\Mail\FuelOrderNotification($fuelOrder)
                );
                
                \Log::info('Fuel order email queued', [
                    'to' => $fuelPoint->email,
                    'fuel_order_id' => $fuelOrder->id,
                ]);
                
                return true;
            } catch (\Exception $e) {
                \Log::error('Failed to queue fuel order email', [
                    'to' => $fuelPoint->email,
                    'error' => $e->getMessage(),
                ]);
                
                return false;
            }
        }
        
        return false;
    }

    public function sendRouteChangeEmail($routeChange, string $action): bool
    {
        $trip = $routeChange->trip;
        
        // Send email to logistics user who issued fuel order
        if ($trip->fuelOrder && $trip->fuelOrder->issuedBy && $trip->fuelOrder->issuedBy->email) {
            try {
                \App\Jobs\SendEmailNotification::dispatch(
                    $trip->fuelOrder->issuedBy->email,
                    new \App\Mail\RouteChangeNotification($routeChange, $action)
                );
                
                \Log::info('Route change email queued', [
                    'to' => $trip->fuelOrder->issuedBy->email,
                    'route_change_id' => $routeChange->id,
                    'action' => $action,
                ]);
                
                return true;
            } catch (\Exception $e) {
                \Log::error('Failed to queue route change email', [
                    'to' => $trip->fuelOrder->issuedBy->email,
                    'error' => $e->getMessage(),
                ]);
                
                return false;
            }
        }
        
        return false;
    }
}

