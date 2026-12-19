// Name: Mahad Awais
// Date: 11/22/2026
// Class: CS 290 – Web Development

// Open-Meteo API URL for each city
const weatherApiUrls = {
    newyork: "https://api.open-meteo.com/v1/forecast?latitude=40.7143&longitude=-74.006&hourly=temperature_2m&current=temperature_2m,weather_code&timezone=auto&temperature_unit=fahrenheit",
    phoenix: "https://api.open-meteo.com/v1/forecast?latitude=33.4484&longitude=-112.074&hourly=temperature_2m&current=temperature_2m,weather_code&timezone=auto&temperature_unit=fahrenheit",
    seattle: "https://api.open-meteo.com/v1/forecast?latitude=47.6062&longitude=-122.3321&hourly=temperature_2m&current=temperature_2m,weather_code&timezone=auto&temperature_unit=fahrenheit"
};

// Business hours for each city in 24-hour time
const businessHours = {
    newyork: {
        weekday:  { open: 11, close: 23 },
        saturday: { open: 11, close: 24 },
        sunday:   { open: 12, close: 22 }
    },
    phoenix: {
        weekday:  { open: 10, close: 20 },
        saturday: { open: 10, close: 22 },
        sunday:   null
    },
    seattle: {
        weekday:  { open: 11, close: 21 },
        saturday: { open: 11, close: 22 },
        sunday:   { open: 10, close: 20 }
    }
};

// Run updateCityInfo every time a different city radio button is selected
// Add this in weather-time.js to handle location changes
document.querySelectorAll('input[name="city"]').forEach(radio => {
    radio.addEventListener("change", updateCityInfo);
});

// Show the default city's information when the page first loads
updateCityInfo();

// Add this to your weather-time.js
// Updates the map image and address for the selected city
function updateCityInfo() {
    // The id of the radio button is the city name
    const selectedCity = document.querySelector('input[name="city"]:checked').id;

    // Update the map image and address for the selected city
    updateMap(selectedCity);

    // Update the business hours for the selected city
    updateHours(selectedCity);

    // Update the weather information for the selected city
    fetchWeatherAndTime(selectedCity);
}

// Updates the map image and address for the selected city
function updateMap(city) {
    const mapImages = {
        newyork: "images/map-city1.jpg",
        // TODO: Add your actual city names using the same format as city1
        phoenix: "images/map-city2.jpg",
        seattle: "images/map-city3.jpg"
    };

    const mapLinks = {
        newyork: "https://www.google.com/maps/d/u/0/edit?mid=1l4F8jybGqbrLU3DNpt1k0n_KnKhH1Rc&usp=sharing",
        // TODO: Add additional cities using the same format as city1
        phoenix: "https://www.google.com/maps/d/u/0/edit?mid=18Ymd8uNTI6LlAic-KhlC6MxUG6Mwavs&usp=sharing",
        seattle: "https://www.google.com/maps/d/u/0/edit?mid=1BkTTis5fvDrz2AhCm_aFNkxv1Qxi1Vg&usp=sharing"
    };

    const addresses = {
        newyork: "123 Broadway, New York, NY",
        // TODO: Add additional cities using the same format as city1
        phoenix: "456 Central Ave, Phoenix, AZ",
        seattle: "789 Pike St, Seattle, WA"
    };

    // TODO: Update the map image source, alt text, map link, and address label
    document.getElementById("map-image").src = mapImages[city];
    document.getElementById("map-image").alt = `Map of ${city}`;
    document.getElementById("map-link").href = mapLinks[city];
    document.getElementById("map-address").innerText = addresses[city];
}

// Updates the hours for the selected city
function updateHours(city) {
    const dineInHours = {
        newyork: "Mon-Fri 11 AM - 11 PM, Sat 11 AM - 12 AM, Sun 12 PM - 10 PM",
        phoenix: "Mon-Fri 10 AM - 8 PM, Sat 10 AM - 10 PM, Sun Closed",
        seattle: "Mon-Fri 11 AM - 9 PM, Sat 11 AM - 10 PM, Sun 10 AM - 8 PM"
    };

    const deliveryHours = {
        newyork: "Mon-Fri 11 AM - 10 PM, Sat 11 AM - 11 PM, Sun 12 PM - 9 PM",
        phoenix: "Mon-Fri 10 AM - 7 PM, Sat 10 AM - 9 PM, Sun Closed",
        seattle: "Mon-Fri 11 AM - 8 PM, Sat 11 AM - 9 PM, Sun 10 AM - 7 PM"
    };

    document.getElementById("dine-in-hours").innerText = `Dine-in: ${dineInHours[city]}`;
    document.getElementById("delivery-hours").innerText = `Delivery: ${deliveryHours[city]}`;
}

// Fetch and Display Weather and Time
// This function fetches weather data from Open-Meteo and displays temperature, icon, time, and status
function fetchWeatherAndTime(city) {
    const apiUrl = weatherApiUrls[city];
    fetch(apiUrl)
        .then(response => response.json())
        .then(data => {
            const current = data.current;
            const temp = Math.round(current.temperature_2m);
            const weatherCode = current.weather_code;

            // Open-Meteo gives local time for the requested latitude/longitude
            const apiTime = current.time;        // Example: "2026-05-13T14:30"
            const localDate = new Date(apiTime);

            // Display time for the user
            const localTime = localDate.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            });

            // Use 24-hour time for logic
            const localHour = localDate.getHours();
            // Day of the week (0 = Sunday, 6 = Saturday) used for business hours
            const localDay = localDate.getDay();

            document.getElementById("temperature").innerText = `${temp}°F`;
            document.getElementById("local-time").innerText = `Local Time: ${localTime} (${data.timezone})`;
            showImage("weather-icon", weatherCode, localHour);

            // Update the bistro status
            const isOpen = updateBistroStatus(city, localDay, localHour);
            if (isOpen) {
                updatePatioStatus(temp, weatherCode, localHour);
            } else {
                document.getElementById("patio-status").textContent = "";
            }
        });
}

// Update the bistro status
function updateBistroStatus(city, localDay, localHour) {
    const bistroElement = document.getElementById("bistro-status");

    let todayHours;
    if (localDay === 0) {
        todayHours = businessHours[city].sunday;
    } else if (localDay === 6) {
        todayHours = businessHours[city].saturday;
    } else {
        todayHours = businessHours[city].weekday;
    }

    if (todayHours !== null && localHour >= todayHours.open && localHour < todayHours.close) {
        bistroElement.textContent = "Bistro is OPEN!";
        bistroElement.style.color = "green";
        return true;
    } else {
        bistroElement.textContent = "Bistro is CLOSED!";
        bistroElement.style.color = "red";
        return false;
    }
}

// Determine Patio Status
// This function updates the patio status based on temperature and weather conditions
function updatePatioStatus(temp, weatherCode, localHour) {
    const patioElement = document.getElementById("patio-status");
    if (temp < 55 || temp > 95 || weatherCode >= 55) {
        patioElement.textContent = "Patio is CLOSED!";
        patioElement.style.color = "red";
    } else {
        patioElement.textContent = "Patio is OPEN!";
        patioElement.style.color = "green";
    }
}

// Determine Day/Night Icon
// This function shows the appropriate weather icon based on the time of day and weather conditions
function showImage(elementId, weatherCode, localHour) {

    const isDayTime = localHour >= 6 && localHour < 20; //  DETERMINE IF DAY OR NIGHT

    const weatherImages = {
        Clear: isDayTime ? "clear-day.svg" : "clear-night.svg",
        // ADD IMAGES FOR OTHER TYPES OF WEATHER
        Clouds: isDayTime ? "cloudy-1-day.svg" : "cloudy-1-night.svg",
        Drizzle: isDayTime ? "rainy-2-day.svg" : "rainy-2-night.svg",
        Fog: isDayTime ? "fog-day.svg" : "fog-night.svg",
        Rain: "rainy-1.svg",
        HeavyRain: "rainy-3.svg",
        Snow: "snowy-3.svg",
        Showers: "rainy-2.svg",
        Thunder: "thunderstorms.svg",
        Unknown: "cloudy.svg"
    };

    // Match the weather code to a weather type (same groups as the weather-api example)
    let weatherType;
    switch (weatherCode) {
        case 0:
        case 1:
        case 2:
            weatherType = "Clear";
            break;
        case 3:
            weatherType = "Clouds";
            break;
        case 51:
        case 53:
        case 55:
            weatherType = "Drizzle";
            break;
        case 61:
            weatherType = "Rain";
            break;
        case 63:
        case 65:
            weatherType = "HeavyRain";
            break;
        case 80:
        case 81:
        case 82:
            weatherType = "Showers";
            break;
        case 71:
        case 73:
        case 75:
        case 85:
            weatherType = "Snow";
            break;
        case 45:
        case 48:
            weatherType = "Fog";
            break;
        case 95:
        case 96:
        case 99:
            weatherType = "Thunder";
            break;
        default:
            weatherType = "Unknown";
    }

    const img = document.getElementById(elementId); //  LOCATION OF YOUR IMAGE
    img.src = `images/${weatherImages[weatherType]}`; // CHANGE YOUR WEATHER IMAGE
    img.alt = weatherType;
}