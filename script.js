
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const weatherDisplay = document.getElementById("weatherDisplay");

// Weather descriptions
function getWeatherInfo(code) {
    const weatherTypes = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Depositing Rime Fog", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Moderate Drizzle", "🌦️"],
        55: ["Dense Drizzle", "🌧️"],
        61: ["Slight Rain", "🌧️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Slight Snow", "🌨️"],
        73: ["Moderate Snow", "🌨️"],
        75: ["Heavy Snow", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Moderate Showers", "🌧️"],
        82: ["Violent Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Heavy Thunderstorm", "⛈️"]
    };

    return weatherTypes[code] || ["Unknown Conditions", "🌡️"];
}

// Display loading and error messages

function showMessage(message) {
    weatherDisplay.innerHTML = `
        <div class="loading-state">
            <div class="loading-cloud">☁️</div>
            <p>${message}</p>
        </div>
    `;
}

function showError(message) {
    weatherDisplay.innerHTML = `
        <div class="loading-state">
            <div class="loading-cloud">⚠️</div>
            <p>${message}</p>
        </div>
    `;
}

// Search for city coordinates

// Search for city coordinates
async function searchCity(city) {
    try {
        if (!city.trim()) {
            showMessage("Please enter a city name.");
            return;
        }

        searchBtn.disabled = true;
        searchBtn.textContent = "Searching...";
        showMessage("Finding your city's weather...");

        const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to search for this city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            showError("City not found. Try another name.");
            return;
        }

        const place = geoData.results[0];

        await getWeather(
            place.latitude,
            place.longitude,
            place.name,
            place.country
        );

    } catch (error) {
        showError("Something went wrong. Please try again.");
        console.error(error);
    } finally {
        searchBtn.disabled = false;
        searchBtn.textContent = "Search ↗";
    }
}


 // Fetch weather information
async function getWeather(latitude, longitude, city, country) {
    try {
        showMessage("Loading weather information...");

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=5`;

        const response = await fetch(weatherURL);

        if (!response.ok) {
            throw new Error("Weather data unavailable.");
        }

        const data = await response.json();

        displayWeather(data, city, country);

    } catch (error) {
        showError("Unable to load weather data. Please try again.");
        console.error("Weather Error:", error);
    }
}


// Display weather on the webpage
function displayWeather(data, city, country) {
    const current = data.current;
    const daily = data.daily;

// Dynamic weather theme
const weatherCardTheme = current.is_day
    ? current.weather_code === 0
        ? "sunny-theme"
        : current.weather_code >= 51
            ? "rainy-theme"
            : "cloudy-theme"
    : "night-theme";


    const [description, icon] = getWeatherInfo(current.weather_code);

    const date = new Date(current.time).toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            day: "numeric",
            month: "long"
        }
    );

    let forecastHTML = "";

    for (let i = 0; i < daily.time.length; i++) {
        const [forecastDescription, forecastIcon] =
            getWeatherInfo(daily.weather_code[i]);

        const day = new Date(daily.time[i] + "T12:00:00")
            .toLocaleDateString("en-US", { weekday: "short" });

        forecastHTML += `
            <div class="forecast-card">
                <p>${i === 0 ? "Today" : day}</p>
                <span>${forecastIcon}</span>
                <h3>${Math.round(daily.temperature_2m_max[i])}°</h3>
                <small>${Math.round(daily.temperature_2m_min[i])}°</small>
            </div>
        `;
    }

    weatherDisplay.innerHTML = `
        <section class="weather-card ${weatherCardTheme}">

            <div class="weather-top">
                <div>
                    <p class="weather-date">${date}</p>
                    <h2>${city}, ${country}</h2>
                    <p class="weather-description">${description}</p>
                </div>

                <div class="weather-icon">${icon}</div>
            </div>

            <div class="temperature">
                ${Math.round(current.temperature_2m)}°
                <span>C</span>
            </div>

            <p class="feels-like">
                Feels like ${Math.round(current.apparent_temperature)}°C
            </p>

            <div class="weather-details">

                <div class="detail-card">
                    <span>💧</span>
                    <p>Humidity</p>
                    <h3>${current.relative_humidity_2m}%</h3>
                </div>

                <div class="detail-card">
                    <span>🌬️</span>
                    <p>Wind Speed</p>
                    <h3>${current.wind_speed_10m} km/h</h3>
                </div>

                <div class="detail-card">
                    <span>🌧️</span>
                    <p>Precipitation</p>
                    <h3>${current.precipitation} mm</h3>
                </div>

                <div class="detail-card">
                    <span>🧭</span>
                    <p>Wind Direction</p>
                    <h3>${current.wind_direction_10m}°</h3>
                </div>

            </div>

            <div class="forecast-section">
                <h3>Five-day outlook</h3>
                <div class="forecast-grid">
                    ${forecastHTML}
                </div>
            </div>

        </section>
    `;
}

// Search button
searchBtn.addEventListener("click", () => {
    searchCity(cityInput.value);
});

// Enter key search
cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchCity(cityInput.value);
    }
});

// Current location
locationBtn.addEventListener("click", () => {

    if (!navigator.geolocation) {
        showMessage("Location detection is not supported.");
        return;
    }

    locationBtn.textContent = "Detecting location...";

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            await getWeather(
                position.coords.latitude,
                position.coords.longitude,
                "Your Location",
                ""
            );

            locationBtn.textContent = "◎ Use my current location";
        },
        () => {
            showMessage("Location access unavailable. Please allow location permission or search for a city.");
            locationBtn.textContent = "◎ Use my current location";
        }
    );
});
