// Constants
const API_KEY = '27380320ad1d7953f6ac47bc46499f46'; // Replace with your API key
const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_API_URL = 'https://api.openweathermap.org/data/2.5/forecast';
const ICON_URL = 'https://openweathermap.org/img/wn/';

// DOM Elements
const searchInput = document.getElementById('search-input');
const searchButton = document.getElementById('search-button');
const errorMessage = document.getElementById('error-message');
const loader = document.getElementById('loader');
const weatherContainer = document.getElementById('weather-container');
const cityNameElement = document.getElementById('city-name');
const dateElement = document.getElementById('date');
const weatherIconElement = document.getElementById('weather-icon');
const temperatureElement = document.getElementById('temperature');
const weatherDescriptionElement = document.getElementById('weather-description');
const feelsLikeElement = document.getElementById('feels-like');
const humidityElement = document.getElementById('humidity');
const windElement = document.getElementById('wind');
const pressureElement = document.getElementById('pressure');
const forecastCardsContainer = document.getElementById('forecast-cards');

// Event Listeners
searchButton.addEventListener('click', handleSearch);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSearch();
    }
});

// Initialize on page load - Get current location or use default city
document.addEventListener('DOMContentLoaded', () => {
    // Try to get user's current location
    if (navigator.geolocation) {
        showLoader();
        navigator.geolocation.getCurrentPosition(
            // Success callback
            (position) => {
                const { latitude, longitude } = position.coords;
                getWeatherDataByCoords(latitude, longitude);
            },
            // Error callback
            (error) => {
                console.error("Geolocation error:", error);
                hideLoader();
                // Fallback to default city
                getWeatherData('New York');
            },
            // Options
            { timeout: 10000 }
        );
    } else {
        // Geolocation not supported, fallback to default city
        console.log("Geolocation is not supported by this browser");
        getWeatherData('New York');
    }
});

// Functions
function handleSearch() {
    const city = searchInput.value.trim();
    if (city) {
        getWeatherData(city);
    }
}

async function getWeatherDataByCoords(lat, lon) {
    showLoader();
    hideError();
    
    try {
        // Get current weather by coordinates
        const weatherResponse = await fetch(`${WEATHER_API_URL}?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`);
        
        if (!weatherResponse.ok) {
            throw new Error('Location data not found');
        }
        
        const weatherData = await weatherResponse.json();
        
        // Get forecast data
        const forecastResponse = await fetch(`${FORECAST_API_URL}?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`);
        const forecastData = await forecastResponse.json();
        
        displayWeatherData(weatherData);
        displayForecastData(forecastData);
        
        // Show the weather container
        weatherContainer.style.display = 'block';
    } catch (error) {
        showError();
        weatherContainer.style.display = 'none';
        console.error('Error fetching weather data:', error);
    } finally {
        hideLoader();
    }
}

async function getWeatherData(city) {
    showLoader();
    hideError();
    
    try {
        // Get current weather
        const weatherResponse = await fetch(`${WEATHER_API_URL}?q=${city}&units=metric&appid=${API_KEY}`);
        
        if (!weatherResponse.ok) {
            throw new Error('City not found');
        }
        
        const weatherData = await weatherResponse.json();
        
        // Get forecast data
        const { lat, lon } = weatherData.coord;
        const forecastResponse = await fetch(`${FORECAST_API_URL}?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`);
        const forecastData = await forecastResponse.json();
        
        displayWeatherData(weatherData);
        displayForecastData(forecastData);
        
        // Show the weather container
        weatherContainer.style.display = 'block';
    } catch (error) {
        showError();
        weatherContainer.style.display = 'none';
        console.error('Error fetching weather data:', error);
    } finally {
        hideLoader();
    }
}

function displayWeatherData(data) {
    // Format date
    const currentDate = new Date();
    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    const formattedDate = currentDate.toLocaleDateString('en-US', options);
    
    // Update DOM elements
    cityNameElement.textContent = `${data.name}, ${data.sys.country}`;
    dateElement.textContent = formattedDate;
    weatherIconElement.src = `${ICON_URL}${data.weather[0].icon}@2x.png`;
    weatherIconElement.alt = data.weather[0].description;
    temperatureElement.textContent = `${Math.round(data.main.temp)}°C`;
    weatherDescriptionElement.textContent = data.weather[0].description;
    feelsLikeElement.textContent = `${Math.round(data.main.feels_like)}°C`;
    humidityElement.textContent = `${data.main.humidity}%`;
    windElement.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`; // Convert m/s to km/h
    pressureElement.textContent = `${data.main.pressure} hPa`;
}

function displayForecastData(data) {
    // Clear previous forecast cards
    forecastCardsContainer.innerHTML = '';
    
    // Get forecast for next 5 days at noon
    const forecasts = {};
    const today = new Date().setHours(0, 0, 0, 0);
    
    data.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const day = date.setHours(0, 0, 0, 0);
        
        // Skip today
        if (day === today) return;
        
        // We want one forecast per day (ideally around noon)
        const hour = date.getHours();
        
        if (!forecasts[day] || Math.abs(hour - 12) < Math.abs(new Date(forecasts[day].dt * 1000).getHours() - 12)) {
            forecasts[day] = item;
        }
    });
    
    // Create forecast cards
    Object.values(forecasts).slice(0, 5).forEach(forecast => {
        const date = new Date(forecast.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        
        const forecastCard = document.createElement('div');
        forecastCard.className = 'forecast-card';
        
        forecastCard.innerHTML = `
            <p class="forecast-day">${dayName}</p>
            <img class="forecast-icon" src="${ICON_URL}${forecast.weather[0].icon}.png" alt="${forecast.weather[0].description}">
            <p class="forecast-temp">${Math.round(forecast.main.temp)}°C</p>
            <p class="forecast-description">${forecast.weather[0].description}</p>
        `;
        
        forecastCardsContainer.appendChild(forecastCard);
    });
}

function showLoader() {
    loader.style.display = 'block';
}

function hideLoader() {
    loader.style.display = 'none';
}

function showError() {
    errorMessage.style.display = 'block';
}

function hideError() {
    errorMessage.style.display = 'none';
}