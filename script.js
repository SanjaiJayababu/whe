const API_KEY = "f33b5932c36b41698c5165353260503"; // Replace with your WeatherAPI key
const BASE_URL = "https://api.weatherapi.com/v1/current.json";

const form = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const statusEl = document.getElementById("status");
const card = document.getElementById("weather-card");
const globeEl = document.getElementById("globe");

const cityNameEl = document.getElementById("city-name");
const descriptionEl = document.getElementById("weather-description");
const temperatureEl = document.getElementById("temperature");
const humidityEl = document.getElementById("humidity");
const feelsLikeEl = document.getElementById("feels-like");
const windEl = document.getElementById("wind");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();

  if (!city) {
    showStatus("Please enter a city name.", "error");
    return;
  }

  if (!API_KEY) {
    showStatus("Add your WeatherAPI key in script.js (API_KEY) to fetch real data.", "error");
    return;
  }

  await fetchWeather(city);
});

function showStatus(message, type = "") {
  statusEl.textContent = message;
  statusEl.className = "status";
  if (type) {
    statusEl.classList.add(type);
  }
}

async function fetchWeather(city) {
  showStatus("Loading weather data…", "loading");
  card.classList.add("hidden");

  const params = new URLSearchParams({
    key: API_KEY,
    q: city,
    aqi: "no",
  });

  try {
    const response = await fetch(`${BASE_URL}?${params.toString()}`);
    const data = await response.json();

    if (!response.ok) {
      const apiMessage = data?.error?.message;
      if (apiMessage) {
        throw new Error(apiMessage);
      }
      throw new Error("Unable to fetch weather right now. Try again later.");
    }
    renderWeather(data);
    showStatus("");
  } catch (error) {
    showStatus(error.message || "Something went wrong.", "error");
  }
}

function renderWeather(data) {
  const {
    location: { name, country, lat, lon } = {},
    current: { temp_c, humidity, feelslike_c, wind_kph, condition } = {},
  } = data;

  cityNameEl.textContent = country ? `${name}, ${country}` : name;
  descriptionEl.textContent = condition?.text ?? "Current conditions";
  temperatureEl.textContent = typeof temp_c === "number" ? Math.round(temp_c) : "--";

  humidityEl.innerHTML =
    typeof humidity === "number"
      ? `${humidity}<span class="unit">%</span>`
      : "--";

  feelsLikeEl.innerHTML =
    typeof feelslike_c === "number"
      ? `${Math.round(feelslike_c)}<span class="unit">°C</span>`
      : "--";

  windEl.innerHTML =
    typeof wind_kph === "number"
      ? `${Math.round(wind_kph)}<span class="unit"> km/h</span>`
      : "--";

  card.classList.remove("hidden");

  if (typeof lat === "number" && typeof lon === "number" && globeEl) {
    updateGlobePosition(lat, lon);
  }
}

function updateGlobePosition(lat, lon) {
  // Map longitude (-180 to 180) to Y rotation (0 to 360)
  const rotationY = ((lon + 180) / 360) * 360;
  // Map latitude (-90 to 90) to a gentle X tilt (-25 to 25)
  const maxTilt = 25;
  const rotationX = (-(lat / 90)) * maxTilt;

  globeEl.style.transition = "transform 1.4s cubic-bezier(0.22, 0.61, 0.36, 1)";
  globeEl.style.animation = "none";
  requestAnimationFrame(() => {
    globeEl.style.transform = `translateY(-4px) rotate3d(1, 0, 0, ${rotationX}deg) rotate3d(0, 1, 0, ${rotationY}deg)`;
  });

  // After focusing on the city, resume a gentle idle spin
  setTimeout(() => {
    globeEl.style.transition = "";
    globeEl.style.animation = "globe-spin 26s linear infinite";
  }, 2200);
}

