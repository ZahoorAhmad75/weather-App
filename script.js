/*
    WEATHER APP - script.js

    WHERE THE WEATHER DATA COMES FROM (the API)
    -------------------------------------------
    Service:   OpenWeatherMap, "Current weather data" API (free plan)
    Website:   https://openweathermap.org   (create a free account, then open "My API keys")
    API path:  https://api.openweathermap.org/data/2.5/weather
    Full call: https://api.openweathermap.org/data/2.5/weather?q=CITY&units=metric&appid=YOUR_API_KEY
        q=CITY        -> the city typed by the user
        units=metric  -> temperature in Celsius and wind speed in meters/second
        appid=KEY     -> your personal API key (the "password" that allows you to use the API)
    Weather picture:   https://openweathermap.org/img/wn/ICON@4x.png
        (ICON is a code like "10d" that the API sends back, for example 01d = clear day, 10d = rain)

    CHANGES MADE IN THIS VERSION (compared to the old script):
    1. BUG: document.querySelector(".inoutBox") was a typo. The input has the class "input-box",
       so inputBox was null and clicking the search button crashed. Fixed.
    2. BUG: "if (weather_data.cod = `404`)" used ONE equals sign. That is an assignment, not a
       comparison, so the code always said "Location not found". Now we check response.ok and
       the status code properly.
    3. The API call was a placeholder ("paste url") and the key was "//paste API key here".
       Now the real API path is written below, and you only need to paste your API key.
    4. Added units=metric. The old code subtracted 273.15 by hand (Kelvin to Celsius).
       Now the API gives Celsius directly.
    5. The temperature text was written as `${...}C`, which removed the small <sup>C</sup>.
       It now uses <sup>°C</sup>. Wind speed is converted from m/s to Km/H (multiply by 3.6).
    6. The weather picture used 5 placeholder links in a switch. Now it uses the icon that
       OpenWeatherMap sends for every weather type (not only Clouds, Clear, Rain, Mist, Snow).
    7. Added the Enter key (search without clicking the button), an empty-input check,
       and clear messages for: city not found, wrong or not-yet-active API key, and no internet.
*/

const inputBox = document.querySelector(".input-box");          // FIX: was ".inoutBox"
const searchBtn = document.getElementById("searchBtn");
const weather_img = document.querySelector(".weather-img");
const termperature = document.querySelector(".temperature");
const description = document.querySelector(".description");
const wind_speed = document.getElementById("wind-speed");
const humidity = document.getElementById("humidity");
const location_not_found = document.querySelector(".location-not-found");
const weather_body = document.querySelector(".weather-body");
const error_text = document.getElementById("error-text");

// PASTE YOUR API KEY HERE (between the quotes).
// Get it from https://openweathermap.org -> your name -> "My API keys".
// A new key can take from a few minutes up to a couple of hours to start working.
const api_key = "PASTE_YOUR_API_KEY_HERE";

// The API path (see the explanation at the top of this file)
const API_URL = "https://api.openweathermap.org/data/2.5/weather";

/*
    showError(message)
    What it does: hides the weather card and shows the "not found" box with the given message.
    Why it is used: the same box is needed for several problems (city not found, wrong key,
    no internet), so one function avoids repeating the code.
    Without it: the user would see nothing when something goes wrong.
*/
function showError(message) {
    error_text.innerText = message;
    location_not_found.style.display = "flex";
    weather_body.style.display = "none";
}

/*
    checkWeather(city)
    What it does: asks the OpenWeatherMap API for the weather of the city and shows the result.
    Why it is "async": fetch() takes time (it goes over the internet), and "await" makes the code
    wait for the answer before continuing.
    Without it: the page would try to show data that has not arrived yet.
*/
async function checkWeather(city) {
    city = city.trim();

    // Nothing typed -> ask the user to type a city (avoids a useless API call)
    if (city === "") {
        showError("Please enter a city name");
        return;
    }

    // The API key was not pasted yet -> tell the user what to do
    if (api_key === "PASTE_YOUR_API_KEY_HERE") {
        showError("API key missing. Paste your key in script.js");
        return;
    }

    // Build the full API address. encodeURIComponent makes names with spaces safe (e.g. "New York").
    const url = `${API_URL}?q=${encodeURIComponent(city)}&units=metric&appid=${api_key}`;

    let response;
    let weather_data;

    try {
        // THIS is the line that calls the API
        response = await fetch(url);
        weather_data = await response.json();
    } catch (error) {
        // fetch fails completely when there is no internet or the server is blocked
        console.log("Network error:", error);
        showError("Cannot reach the weather server. Check your internet.");
        return;
    }

    // FIX: the old code did "weather_data.cod = `404`" (assignment, always true).
    // Now we really check what the server answered.
    if (!response.ok) {
        console.log("API error:", weather_data);
        if (response.status === 404) {
            showError("Sorry, Location not found!!!");
        } else if (response.status === 401) {
            showError("Invalid or not yet active API key");
        } else {
            showError(weather_data.message || "Something went wrong");
        }
        return;
    }

    // Success: hide the error box, show the weather box and fill in the values
    location_not_found.style.display = "none";
    weather_body.style.display = "flex";

    termperature.innerHTML = `${Math.round(weather_data.main.temp)}<sup>°C</sup>`;
    description.innerHTML = `${weather_data.weather[0].description}`;
    humidity.innerHTML = `${weather_data.main.humidity}%`;
    // The API gives meters/second. Multiply by 3.6 to get kilometers/hour.
    wind_speed.innerHTML = `${(weather_data.wind.speed * 3.6).toFixed(1)} Km/H`;

    // Weather picture from OpenWeatherMap, chosen by the icon code the API sent back
    weather_img.src = `https://openweathermap.org/img/wn/${weather_data.weather[0].icon}@4x.png`;
    weather_img.alt = weather_data.weather[0].main;

    console.log(weather_data);
}

// Search when the button is clicked
searchBtn.addEventListener("click", () => {
    checkWeather(inputBox.value);
});

// NEW: search when the Enter key is pressed inside the input box
inputBox.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        checkWeather(inputBox.value);
    }
});
