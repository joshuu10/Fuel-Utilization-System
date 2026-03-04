# Google Maps Integration Setup

This system now uses Google Maps for location selection instead of manually entering latitude and longitude coordinates.

## Features

- **Google Places Autocomplete**: Search and select locations from Google Maps
- **Automatic Coordinate Extraction**: Latitude and longitude are automatically extracted from selected places
- **Address Auto-fill**: Full address is automatically populated from Google Maps
- **Auto-Distance Calculation**: For routes, distance is automatically calculated when both Point A and Point B are selected
- **Visual Feedback**: Location selection status with chips showing coordinates
- **Smart Loading States**: Shows loading indicator while Google Maps initializes
- **Error Handling**: Graceful fallback if Google Maps fails to load
- **Used in**:
  - Fuel Points (location selection)
  - Routes (Point A and Point B selection with auto-distance calculation)
  - Trucks (current location tracking)

## Setup Instructions

### 1. Get a Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the following APIs:
   - **Places API** (required for location autocomplete)
   - **Maps JavaScript API** (required for maps functionality)
4. Go to "Credentials" → "Create Credentials" → "API Key"
5. Copy your API key

### 2. Configure the API Key

1. In the `frontend` directory, create a `.env` file (or edit existing):
   ```bash
   cd frontend
   ```

2. Add your Google Maps API key:
   ```
   VITE_GOOGLE_MAPS_API_KEY=your_actual_api_key_here
   ```

3. Restart your frontend development server:
   ```bash
   npm run dev
   ```

### 3. (Optional) Restrict API Key

For production, restrict your API key:
- **Application restrictions**: HTTP referrers (web sites)
- **API restrictions**: Restrict to "Places API" and "Maps JavaScript API"

## Usage

### Fuel Points
- Click "Add Fuel Point" or edit an existing one
- In the "Location" field, start typing to search for a location
- Select a location from Google Maps suggestions
- Latitude, Longitude, and Address are automatically filled

### Routes
- Click "Add Route" or edit an existing one
- For Point A and Point B:
  - Use the Google Maps location picker to search and select locations
  - Point names are auto-filled from the selected location
  - Coordinates are automatically extracted
  - **Distance is automatically calculated** when both points are selected (straight-line distance using Haversine formula)
  - You can manually override the calculated distance if needed

### Trucks
- Click "Add Truck" or edit an existing one
- Use the "Current Location" field to search and select the truck's location
- Coordinates and location text are automatically filled

## Fallback Behavior

If Google Maps fails to load or API key is not configured:
- The location picker will still work as a regular text input
- Users can manually enter latitude and longitude if needed
- A warning message will be displayed in the browser console

## Cost Considerations

Google Maps API has usage-based pricing:
- **Places API Autocomplete**: Free tier includes $200 credit per month
- **Maps JavaScript API**: Free tier includes $200 credit per month
- Monitor usage in Google Cloud Console

For development/testing, the free tier is usually sufficient.

## Troubleshooting

### Google Maps not loading
- Check that `VITE_GOOGLE_MAPS_API_KEY` is set in `.env`
- Verify the API key is valid in Google Cloud Console
- Ensure "Places API" and "Maps JavaScript API" are enabled
- Check browser console for error messages

### Location picker not showing suggestions
- Verify Places API is enabled
- Check API key restrictions (should allow your domain)
- Ensure the API key has proper permissions

### Coordinates not auto-filling
- Make sure you select a location from the dropdown (don't just type)
- Check browser console for JavaScript errors
- Verify the selected place has geometry data
