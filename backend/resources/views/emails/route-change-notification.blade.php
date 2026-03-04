<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Route Change {{ $action }}</title>
</head>
<body>
    <h2>Route Change {{ $action }}</h2>
    
    <p>Dear Logistics Team,</p>
    
    <p>A route change for Trip #{{ $trip->id }} has been <strong>{{ strtolower($action) }}</strong>.</p>
    
    <table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse;">
        <tr>
            <td><strong>Truck:</strong></td>
            <td>{{ $truck->plate_no }}</td>
        </tr>
        <tr>
            <td><strong>Old Route:</strong></td>
            <td>{{ $routeChange->oldRoute->name }}<br>
                {{ $routeChange->oldRoute->point_a_name }} → {{ $routeChange->oldRoute->point_b_name }}<br>
                Distance: {{ $routeChange->old_distance_km }} km<br>
                Fuel Required: {{ $routeChange->old_fuel_required_liters }} L
            </td>
        </tr>
        <tr>
            <td><strong>New Route:</strong></td>
            <td>{{ $routeChange->newRoute->name }}<br>
                {{ $routeChange->newRoute->point_a_name }} → {{ $routeChange->newRoute->point_b_name }}<br>
                Distance: {{ $routeChange->new_distance_km ?? 'TBD' }} km<br>
                Fuel Required: {{ $routeChange->new_fuel_required_liters ?? 'TBD' }} L
            </td>
        </tr>
        <tr>
            <td><strong>Reason:</strong></td>
            <td>{{ $routeChange->reason }}</td>
        </tr>
        <tr>
            <td><strong>Priority:</strong></td>
            <td>{{ $routeChange->priority }}</td>
        </tr>
        @if($action === 'REJECTED' && $routeChange->rejection_reason)
        <tr>
            <td><strong>Rejection Reason:</strong></td>
            <td>{{ $routeChange->rejection_reason }}</td>
        </tr>
        @endif
    </table>
    
    @if($action === 'APPROVED')
    <p><strong>Action Required:</strong> The trip has been updated with the new route. Please review fuel requirements and issue a new fuel order if needed.</p>
    @elseif($action === 'REJECTED')
    <p><strong>Action Required:</strong> Please continue with the original route as planned.</p>
    @endif
    
    <p>Thank you,<br>Fuel Utilization System</p>
</body>
</html>
