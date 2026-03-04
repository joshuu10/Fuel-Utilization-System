import { useEffect, useRef, useState } from 'react'
import { TextField, Box, InputAdornment, Chip, CircularProgress, Alert } from '@mui/material'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ErrorIcon from '@mui/icons-material/Error'

// Load Google Maps script dynamically
const loadGoogleMapsScript = (apiKey) => {
  return new Promise((resolve, reject) => {
    // Check if script already loaded
    if (window.google && window.google.maps && window.google.maps.places) {
      resolve()
      return
    }

    // Check if script is already being loaded
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]')
    if (existingScript) {
      existingScript.addEventListener('load', resolve)
      existingScript.addEventListener('error', reject)
      return
    }

    // Create and load script
    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`
    script.async = true
    script.defer = true
    script.onload = resolve
    script.onerror = reject
    document.head.appendChild(script)
  })
}

const GoogleMapsLocationPicker = ({
  label,
  value = '',
  onChange,
  onLocationSelect,
  required = false,
  error = false,
  helperText = '',
  placeholder = 'Search for a location...',
  disabled = false,
  name,
  fullWidth = true,
  defaultValue = '',
}) => {
  const inputRef = useRef(null)
  const autocompleteRef = useRef(null)
  const [inputValue, setInputValue] = useState(value || defaultValue || '')
  const [isGoogleMapsLoaded, setIsGoogleMapsLoaded] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load Google Maps script
  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
    
    if (!apiKey) {
      console.warn('Google Maps API key not found. Please set VITE_GOOGLE_MAPS_API_KEY in your .env file')
      setLoadError(true)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    loadGoogleMapsScript(apiKey)
      .then(() => {
        setIsGoogleMapsLoaded(true)
        setLoadError(false)
        setIsLoading(false)
      })
      .catch((error) => {
        console.error('Failed to load Google Maps:', error)
        setLoadError(true)
        setIsLoading(false)
      })
  }, [])

  // Initialize Google Places Autocomplete
  useEffect(() => {
    if (!isGoogleMapsLoaded || !inputRef.current) return

    // Initialize autocomplete
    const autocomplete = new window.google.maps.places.Autocomplete(inputRef.current, {
      types: ['establishment', 'geocode'],
      fields: ['geometry', 'formatted_address', 'name', 'place_id', 'address_components'],
    })

    autocompleteRef.current = autocomplete

    // Handle place selection
    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace()

      if (place.geometry) {
        const lat = place.geometry.location.lat()
        const lng = place.geometry.location.lng()
        const address = place.formatted_address || place.name || ''
        const name = place.name || ''

        setInputValue(address)
        setSelectedLocation({ lat, lng, address, name })

        // Call onChange with address
        if (onChange) {
          onChange({
            target: {
              name: name || 'address',
              value: address,
            },
          })
        }

        // Call onLocationSelect with full location data
        if (onLocationSelect) {
          onLocationSelect({
            lat,
            lng,
            address,
            name,
            placeId: place.place_id,
          })
        }
      } else {
        // Place selected but no geometry (user just typed)
        setSelectedLocation(null)
      }
    })

    // Cleanup
    return () => {
      if (autocompleteRef.current) {
        window.google.maps.event.clearInstanceListeners(autocompleteRef.current)
      }
    }
  }, [isGoogleMapsLoaded, onChange, onLocationSelect])

  // Update input value when prop changes
  useEffect(() => {
    if (value !== undefined) {
      setInputValue(value)
    }
  }, [value])

  const handleInputChange = (e) => {
    setInputValue(e.target.value)
    // Clear selected location when user types manually
    if (e.target.value !== selectedLocation?.address) {
      setSelectedLocation(null)
    }
    if (onChange) {
      onChange(e)
    }
  }

  // Reset selected location when value prop changes externally
  useEffect(() => {
    if (value !== selectedLocation?.address) {
      setSelectedLocation(null)
    }
  }, [value])

  const getHelperText = () => {
    if (helperText) return helperText
    if (loadError) return 'Google Maps unavailable. You can still enter location manually.'
    if (isLoading) return 'Loading Google Maps...'
    if (selectedLocation) return `Location selected: ${selectedLocation.lat.toFixed(6)}, ${selectedLocation.lng.toFixed(6)}`
    if (isGoogleMapsLoaded) return 'Start typing to search for a location on Google Maps'
    return 'Initializing...'
  }

  return (
    <Box>
      <TextField
        inputRef={inputRef}
        fullWidth={fullWidth}
        name={name}
        label={label}
        value={inputValue}
        onChange={handleInputChange}
        required={required}
        error={error || (loadError && required)}
        helperText={getHelperText()}
        placeholder={placeholder}
        disabled={disabled || isLoading}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              {isLoading ? (
                <CircularProgress size={20} />
              ) : loadError ? (
                <ErrorIcon sx={{ color: 'error.main', fontSize: 20 }} />
              ) : selectedLocation ? (
                <CheckCircleIcon sx={{ color: 'success.main', fontSize: 20 }} />
              ) : (
                <LocationOnIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
              )}
            </InputAdornment>
          ),
        }}
      />
      {selectedLocation && (
        <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Chip
            icon={<CheckCircleIcon />}
            label="Location Selected"
            color="success"
            size="small"
            sx={{ fontSize: '0.75rem' }}
          />
          <Chip
            label={`Lat: ${selectedLocation.lat.toFixed(6)}`}
            size="small"
            variant="outlined"
            sx={{ fontSize: '0.75rem' }}
          />
          <Chip
            label={`Lng: ${selectedLocation.lng.toFixed(6)}`}
            size="small"
            variant="outlined"
            sx={{ fontSize: '0.75rem' }}
          />
        </Box>
      )}
      {loadError && (
        <Alert severity="warning" sx={{ mt: 1, fontSize: '0.875rem' }}>
          Google Maps is not available. You can manually enter latitude and longitude coordinates.
        </Alert>
      )}
    </Box>
  )
}

export default GoogleMapsLocationPicker
