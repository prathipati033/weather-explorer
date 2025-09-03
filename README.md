# Weather Explorer

An interactive web-based weather application that provides detailed atmospheric data for any location on a world map.

## Features

### Core Functionality
- **Interactive World Map**: Full-screen map with zoom and pan capabilities
- **Hover-to-View**: Real-time weather data popup on mouse hover
- **Temperature Units**: Toggle between Celsius and Fahrenheit
- **Comprehensive Data**: Shows city name, temperature, precipitation, altitude, and air quality

### Technical Features
- **Performance Optimized**: 300ms debouncing and intelligent caching
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Error Handling**: Graceful handling of data loading failures
- **Modern UI**: Clean, intuitive interface with smooth animations

## Data Displayed

For each location, the application shows:
- **City/Town Name**: Accurate geographical location
- **Temperature**: Current temperature in °C or °F
- **Precipitation**: Weather conditions and rainfall amount
- **Altitude**: Elevation in meters and feet
- **Air Quality**: AQI index with category rating

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Mapping**: Leaflet.js for interactive maps
- **Styling**: Modern CSS with responsive design
- **Data**: Simulated realistic weather data (demo mode)

## Usage

1. Open the application in a web browser
2. Hover over any location on the map to see weather data
3. Use mouse wheel to zoom in/out
4. Click and drag to pan around the map
5. Toggle temperature units using the controls in the header

## Demo Mode

The current version uses simulated data that generates realistic weather patterns based on geographical coordinates. This provides a fully functional demonstration without requiring API keys.

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Performance

- Debounced API calls prevent excessive requests
- Intelligent caching reduces redundant data fetching
- Optimized for smooth interaction even with rapid mouse movement