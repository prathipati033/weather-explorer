class WeatherExplorer {
    constructor() {
        this.map = null;
        this.currentPopup = null;
        this.tempUnit = 'celsius';
        this.cache = new Map();
        this.debounceTimer = null;
        this.isLoading = false;
        
        this.init();
    }
    
    init() {
        this.initMap();
        this.bindEvents();
        this.setupTemperatureToggle();
    }
    
    initMap() {
        // Initialize the map
        this.map = L.map('map', {
            center: [20, 0],
            zoom: 2,
            zoomControl: true,
            worldCopyJump: false,  // Disable world copy jumping
            maxBounds: [[-90, -180], [90, 180]],  // Restrict to valid world coordinates
            maxBoundsViscosity: 1.0  // Make bounds sticky
        });
        
        // Add tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 18,
            minZoom: 2
        }).addTo(this.map);
        
        // Add hover event listener
        this.map.on('mousemove', (e) => {
            this.handleMapHover(e);
        });
        
        // Clear popup when mouse leaves map
        this.map.on('mouseout', () => {
            this.clearPopup();
        });
    }
    
    bindEvents() {
        // Handle window resize
        window.addEventListener('resize', () => {
            this.map.invalidateSize();
        });
    }
    
    setupTemperatureToggle() {
        const tempRadios = document.querySelectorAll('input[name="temp-unit"]');
        tempRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.tempUnit = e.target.value;
                // Clear cache to refresh with new unit
                this.cache.clear();
            });
        });
    }
    
    handleMapHover(e) {
        let { lat, lng } = e.latlng;
        
        // Normalize coordinates to valid ranges
        lat = Math.max(-90, Math.min(90, lat));
        lng = ((lng + 180) % 360) - 180;  // Normalize longitude to -180 to 180
        
        // Debounce API calls
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => {
            this.fetchWeatherData(lat, lng);
        }, 300);
    }
    
    async fetchWeatherData(lat, lng) {
        if (this.isLoading) return;
        
        const cacheKey = `${lat.toFixed(2)},${lng.toFixed(2)},${this.tempUnit}`;
        
        // Check cache first
        if (this.cache.has(cacheKey)) {
            this.showWeatherPopup(lat, lng, this.cache.get(cacheKey));
            return;
        }
        
        this.isLoading = true;
        this.showLoading();
        
        try {
            // Fetch weather data from OpenWeatherMap API
            const weatherData = await this.getWeatherData(lat, lng);
            const locationData = await this.getLocationData(lat, lng);
            
            const combinedData = {
                ...weatherData,
                ...locationData,
                coordinates: { lat, lng }
            };
            
            // Cache the result
            this.cache.set(cacheKey, combinedData);
            
            this.hideLoading();
            this.showWeatherPopup(lat, lng, combinedData);
            
        } catch (error) {
            console.error('Error fetching weather data:', error);
            this.hideLoading();
            this.showError('Unable to fetch weather data for this location');
        } finally {
            this.isLoading = false;
        }
    }
    
    async getWeatherData(lat, lng) {
        // Using OpenWeatherMap API (free tier)
        const API_KEY = 'demo'; // In a real app, this would be from environment variables
        
        // For demo purposes, we'll simulate API responses with realistic data
        // In production, you would use: 
        // const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${API_KEY}&units=${this.tempUnit === 'celsius' ? 'metric' : 'imperial'}`);
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 200));
        
        // Generate realistic weather data based on coordinates
        const temp = this.generateRealisticTemperature(lat, lng);
        const precipitation = this.generatePrecipitation(lat, lng);
        const airQuality = this.generateAirQuality(lat, lng);
        
        return {
            temperature: temp,
            precipitation: precipitation,
            airQuality: airQuality
        };
    }
    
    async getLocationData(lat, lng) {
        // Simulate reverse geocoding and elevation API
        await new Promise(resolve => setTimeout(resolve, 150));
        
        const cityName = this.generateCityName(lat, lng);
        const altitude = this.generateAltitude(lat, lng);
        
        return {
            cityName: cityName,
            altitude: altitude
        };
    }
    
    generateRealisticTemperature(lat, lng) {
        // Generate temperature based on latitude (closer to equator = warmer)
        const baseTemp = 30 - Math.abs(lat) * 0.8;
        const variation = (Math.sin(lng * 0.1) + Math.cos(lat * 0.1)) * 10;
        const seasonal = Math.sin(Date.now() / (1000 * 60 * 60 * 24 * 365) * 2 * Math.PI) * 15;
        
        let celsius = baseTemp + variation + seasonal + (Math.random() - 0.5) * 10;
        celsius = Math.round(celsius * 10) / 10;
        
        if (this.tempUnit === 'fahrenheit') {
            return {
                value: Math.round((celsius * 9/5 + 32) * 10) / 10,
                unit: '°F'
            };
        }
        
        return {
            value: celsius,
            unit: '°C'
        };
    }
    
    generatePrecipitation(lat, lng) {
        const precipTypes = ['Clear sky', 'Light rain', 'Heavy rain', 'Snow', 'Drizzle', 'Thunderstorm', 'Cloudy'];
        const isNearEquator = Math.abs(lat) < 30;
        const isCoastal = Math.abs(lng % 30) < 5;
        
        let precipIndex;
        if (isNearEquator && isCoastal) {
            precipIndex = Math.floor(Math.random() * 4) + 1; // More likely rain
        } else if (Math.abs(lat) > 60) {
            precipIndex = Math.random() < 0.3 ? 3 : 0; // More likely snow or clear
        } else {
            precipIndex = Math.floor(Math.random() * precipTypes.length);
        }
        
        const amount = precipIndex > 0 ? Math.round(Math.random() * 20 * 10) / 10 : 0;
        
        return {
            type: precipTypes[precipIndex],
            amount: amount > 0 ? `${amount}mm` : ''
        };
    }
    
    generateAirQuality(lat, lng) {
        // Generate AQI based on population density simulation
        const isUrban = Math.abs(lat % 10) < 2 && Math.abs(lng % 15) < 3;
        const baseAQI = isUrban ? 80 + Math.random() * 120 : 20 + Math.random() * 60;
        const aqi = Math.round(baseAQI);
        
        let category;
        if (aqi <= 50) category = 'Good';
        else if (aqi <= 100) category = 'Moderate';
        else if (aqi <= 150) category = 'Unhealthy for Sensitive';
        else if (aqi <= 200) category = 'Unhealthy';
        else category = 'Very Unhealthy';
        
        return {
            value: aqi,
            category: category
        };
    }
    
    generateCityName(lat, lng) {
        // Check if coordinates are over ocean first
        const isOcean = this.isOverOcean(lat, lng);
        if (isOcean) {
            return this.getOceanName(lat, lng);
        }
        
        // Generate realistic city names based on geographic regions
        return this.getCityByRegion(lat, lng);
    }
    
    getCityByRegion(lat, lng) {
        // Define geographic regions with appropriate cities
        const regions = {
            // North America
            northAmerica: {
                bounds: { latMin: 25, latMax: 70, lngMin: -170, lngMax: -50 },
                cities: ['New York', 'Los Angeles', 'Chicago', 'Toronto', 'Vancouver', 'Mexico City', 'Miami', 'Seattle', 'Denver', 'Montreal']
            },
            // South America  
            southAmerica: {
                bounds: { latMin: -55, latMax: 15, lngMin: -85, lngMax: -30 },
                cities: ['São Paulo', 'Buenos Aires', 'Rio de Janeiro', 'Lima', 'Bogotá', 'Santiago', 'Caracas', 'Quito', 'La Paz', 'Montevideo']
            },
            // Europe
            europe: {
                bounds: { latMin: 35, latMax: 75, lngMin: -10, lngMax: 50 },
                cities: ['London', 'Paris', 'Berlin', 'Rome', 'Madrid', 'Amsterdam', 'Stockholm', 'Vienna', 'Prague', 'Warsaw', 'Athens', 'Lisbon', 'Dublin', 'Copenhagen']
            },
            // Africa
            africa: {
                bounds: { latMin: -35, latMax: 40, lngMin: -20, lngMax: 55 },
                cities: ['Cairo', 'Lagos', 'Kinshasa', 'Johannesburg', 'Nairobi', 'Casablanca', 'Addis Ababa', 'Accra', 'Tunis', 'Algiers']
            },
            // Russia/Central Asia (large region) - Check this first to avoid overlap
            russia: {
                bounds: { latMin: 50, latMax: 80, lngMin: 30, lngMax: 180 },
                cities: ['Moscow', 'St. Petersburg', 'Novosibirsk', 'Yekaterinburg', 'Almaty', 'Tashkent', 'Vladivostok', 'Irkutsk']
            },
            // Asia (including Middle East and South/Southeast Asia)
            asia: {
                bounds: { latMin: -10, latMax: 50, lngMin: 25, lngMax: 150 },
                cities: ['Tokyo', 'Mumbai', 'Delhi', 'Shanghai', 'Beijing', 'Bangkok', 'Jakarta', 'Manila', 'Seoul', 'Karachi', 'Dhaka', 'Ho Chi Minh City', 'Istanbul', 'Tehran', 'Riyadh']
            },
            // Oceania
            oceania: {
                bounds: { latMin: -50, latMax: -5, lngMin: 110, lngMax: 180 },
                cities: ['Sydney', 'Melbourne', 'Auckland', 'Perth', 'Brisbane', 'Adelaide', 'Wellington', 'Canberra']
            }
        };
        
        // Find which region the coordinates belong to
        for (const [regionName, region] of Object.entries(regions)) {
            if (lat >= region.bounds.latMin && lat <= region.bounds.latMax &&
                lng >= region.bounds.lngMin && lng <= region.bounds.lngMax) {
                
                // Select a city from this region using coordinates for consistency
                const index = Math.abs(Math.floor((lat + lng) * 100)) % region.cities.length;
                return region.cities[index];
            }
        }
        
        // Fallback for coordinates that don't match any region (e.g., remote islands)
        const fallbackCities = ['Remote Settlement', 'Island Community', 'Coastal Town', 'Mountain Village', 'Desert Outpost'];
        const index = Math.abs(Math.floor((lat + lng) * 100)) % fallbackCities.length;
        return fallbackCities[index];
    }
    
    isOverOcean(lat, lng) {
        // Much more conservative ocean detection - only mark as ocean if clearly over water
        
        // Central Pacific Ocean (between Americas and Asia/Australia)
        if (lng > -160 && lng < -120 && lat > -40 && lat < 40) return true;
        
        // Central Atlantic Ocean (between Americas and Europe/Africa)
        if (lng > -40 && lng < -10 && lat > -30 && lat < 50) return true;
        
        // Central Indian Ocean (between Africa and Australia)
        if (lng > 60 && lng < 100 && lat > -40 && lat < 10) return true;
        
        // Arctic Ocean (far north)
        if (lat > 75) return true;
        
        // Antarctic Ocean (far south)
        if (lat < -60) return true;
        
        // Only return true for clearly oceanic areas
        return false;
    }
    
    getOceanName(lat, lng) {
        if (lng > -180 && lng < -60) return 'Pacific Ocean';
        if (lng > -60 && lng < 20) return 'Atlantic Ocean';
        if (lng > 20 && lng < 120) return 'Indian Ocean';
        return 'Ocean';
    }
    
    generateAltitude(lat, lng) {
        // Generate altitude based on coordinate patterns (mountains, plains, etc.)
        const isMountainous = Math.abs(lat % 20) < 5 && Math.abs(lng % 25) < 5;
        const isCoastal = Math.abs(lng % 30) < 2;
        
        let meters;
        if (isMountainous) {
            meters = 500 + Math.random() * 3000;
        } else if (isCoastal) {
            meters = Math.random() * 100;
        } else {
            meters = Math.random() * 800;
        }
        
        meters = Math.round(meters);
        const feet = Math.round(meters * 3.28084);
        
        return {
            meters: meters,
            feet: feet
        };
    }
    
    showWeatherPopup(lat, lng, data) {
        this.clearPopup();
        
        const popupContent = this.createPopupContent(data);
        
        this.currentPopup = L.popup({
            closeButton: false,
            autoClose: false,
            closeOnClick: false,
            className: 'weather-popup-container'
        })
        .setLatLng([lat, lng])
        .setContent(popupContent)
        .openOn(this.map);
    }
    
    formatCoordinates(lat, lng) {
        // Format latitude with N/S indicator
        const latAbs = Math.abs(lat).toFixed(4);
        const latDir = lat >= 0 ? 'N' : 'S';
        
        // Format longitude with E/W indicator
        const lngAbs = Math.abs(lng).toFixed(4);
        const lngDir = lng >= 0 ? 'E' : 'W';
        
        return `${latAbs}°${latDir}, ${lngAbs}°${lngDir}`;
    }
    
    createPopupContent(data) {
        const { cityName, temperature, precipitation, altitude, airQuality, coordinates } = data;
        
        // Format coordinates with proper N/S and E/W indicators
        const formattedCoords = this.formatCoordinates(coordinates.lat, coordinates.lng);
        
        return `
            <div class="weather-popup">
                <h3>${cityName}</h3>
                <div class="coordinates">
                    <span class="coord-label">Coordinates:</span>
                    <span class="coord-value">${formattedCoords}</span>
                </div>
                <div class="weather-data">
                    <div class="weather-item">
                        <span class="weather-label">Temperature:</span>
                        <span class="weather-value temperature">${temperature.value}${temperature.unit}</span>
                    </div>
                    <div class="weather-item">
                        <span class="weather-label">Precipitation:</span>
                        <span class="weather-value precipitation">${precipitation.type}${precipitation.amount ? ' (' + precipitation.amount + ')' : ''}</span>
                    </div>
                    <div class="weather-item">
                        <span class="weather-label">Altitude:</span>
                        <span class="weather-value altitude">${altitude.meters}m (${altitude.feet}ft)</span>
                    </div>
                    <div class="weather-item">
                        <span class="weather-label">Air Quality:</span>
                        <span class="weather-value air-quality">${airQuality.value} AQI (${airQuality.category})</span>
                    </div>
                </div>
            </div>
        `;
    }
    
    clearPopup() {
        if (this.currentPopup) {
            this.map.closePopup(this.currentPopup);
            this.currentPopup = null;
        }
    }
    
    showLoading() {
        document.getElementById('loading').classList.remove('hidden');
    }
    
    hideLoading() {
        document.getElementById('loading').classList.add('hidden');
    }
    
    showError(message) {
        const errorElement = document.getElementById('error');
        errorElement.textContent = message;
        errorElement.classList.remove('hidden');
        
        setTimeout(() => {
            errorElement.classList.add('hidden');
        }, 3000);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new WeatherExplorer();
});