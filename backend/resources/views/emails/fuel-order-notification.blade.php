<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Fuel Order Assignment</title>
</head>
<body>
    <h2>Fuel Order Assignment</h2>
    
    <p>Dear {{ $fuelPoint->name }},</p>
    
    <p>A fuel order has been issued for the following trip:</p>
    
    <table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse;">
        <tr>
            <td><strong>Truck:</strong></td>
            <td>{{ $truck->plate_no }} ({{ $truck->model ?? 'N/A' }})</td>
        </tr>
        <tr>
            <td><strong>Driver:</strong></td>
            <td>{{ $driver->name }} ({{ $driver->phone }})</td>
        </tr>
        <tr>
            <td><strong>Route:</strong></td>
            <td>{{ $route->point_a_name }} → {{ $route->point_b_name }}</td>
        </tr>
        <tr>
            <td><strong>Load Type:</strong></td>
            <td>{{ $trip->load_type }}</td>
        </tr>
        <tr>
            <td><strong>Liters Authorized:</strong></td>
            <td><strong>{{ $fuelOrder->liters_authorized }} L</strong></td>
        </tr>
        <tr>
            <td><strong>Fuel Station:</strong></td>
            <td>{{ $fuelPoint->name }}<br>{{ $fuelPoint->address }}</td>
        </tr>
    </table>
    
    <p><strong>Please prepare for the driver's arrival and ensure the authorized amount is available.</strong></p>
    
    <p>Thank you,<br>Fuel Utilization System</p>
</body>
</html>
