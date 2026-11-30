const form = document.getElementById('form');
const cityInput = document.getElementById('city');
const searchBtn = document.getElementById('searchBtn');
const statusEl = document.getElementById('status');
const weatherContent = document.getElementById('weatherContent');
const welcome = document.getElementById('welcome');
const forecastEl = document.getElementById('forecast');

// Weather codes mapped to descriptions and icons
const weatherMap = {
  0: { label: 'Clear sky', icon: '☀️' },
  1: { label: 'Mostly clear', icon: '🌤️' },
  2: { label: 'Partly cloudy', icon: '⛅' },
  3: { label: 'Overcast', icon: '☁️' },
  45: { label: 'Fog', icon: '🌫️' },
  48: { label: 'Rime fog', icon: '🌫️' },
  51: { label: 'Light drizzle', icon: '🌦️' },
  53: { label: 'Drizzle', icon: '🌦️' },
  55: { label: 'Heavy drizzle', icon: '🌧️' },
  56: { label: 'Freezing drizzle', icon: '🌧️' },
  57: { label: 'Heavy freezing drizzle', icon: '🌧️' },
  61: { label: 'Light rain', icon: '🌦️' },
  63: { label: 'Rain', icon: '🌧️' },
  65: { label: 'Heavy rain', icon: '🌧️' },
  66: { label: 'Freezing rain', icon: '🌧️' },
  67: { label: 'Heavy freezing rain', icon: '🌧️' },
  71: { label: 'Light snow', icon: '🌨️' },
  73: { label: 'Snow', icon: '❄️' },
  75: { label: 'Heavy snow', icon: '❄️' },
  77: { label: 'Snow grains', icon: '❄️' },
  80: { label: 'Rain showers', icon: '🌦️' },
  81: { label: 'Heavy showers', icon: '🌧️' },
  82: { label: 'Violent showers', icon: '🌧️' },
  85: { label: 'Snow showers', icon: '🌨️' },
  86: { label: 'Heavy snow showers', icon: '❄️' },
  95: { label: 'Thunderstorm', icon: '⛈️' },
  96: { label: 'Thunderstorm with hail', icon: '⛈️' },
  99: { label: 'Severe thunderstorm', icon: '⛈️' }
};

function getWeatherInfo(code) {
  return weatherMap[code] || {
    label: 'Unknown conditions',
    icon: '🌡️'
  };
}

// Search for a city
async function findCity(name) {
  const url =
    `https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&format=json&name=${encodeURIComponent(name)}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      'The city search service is not responding. Please try again.'
    );
  }

  const data = await response.json();

  if (!data.results || !data.results.length) {
    throw new Error(
      'City not found. Check the spelling and try another city.'
    );
  }

  const city = data.results[0];

  return {
    name: city.name,
    country: city.country || '',
    latitude: city.latitude,
    longitude: city.longitude,
    timezone: city.timezone || ''
  };
}

// Fetch current weather and five-day forecast
async function getWeather(lat, lon) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Could not load the forecast. Please try again.');
  }

  return response.json();
}

// Format dates
function formatDay(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  return {
    day: date.toLocaleDateString(undefined, {
      weekday: 'short'
    }),
    date: date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric'
    })
  };
}

// Render forecast cards
function renderForecast(daily) {
  forecastEl.replaceChildren();

  daily.time.forEach(function (dateString, index) {
    const info = getWeatherInfo(daily.weather_code[index]);
    const date = formatDay(dateString);

    const card = document.createElement('article');
    card.className = 'forecast-card';

    const day = document.createElement('p');
    day.className = 'forecast-day';
    day.textContent = date.day;

    const dateLabel = document.createElement('p');
    dateLabel.className = 'forecast-date';
    dateLabel.textContent = date.date;

    const icon = document.createElement('span');
    icon.className = 'forecast-icon';
    icon.setAttribute('aria-label', info.label);
    icon.textContent = info.icon;

    const condition = document.createElement('p');
    condition.className = 'forecast-condition';
    condition.textContent = info.label;

    const temps = document.createElement('div');
    temps.className = 'forecast-temps';

    const high = document.createElement('span');
    high.textContent =
      `${Math.round(daily.temperature_2m_max[index])}°`;

    const low = document.createElement('span');
    low.className = 'low';
    low.textContent =
      `${Math.round(daily.temperature_2m_min[index])}°`;

    temps.append(high, low);
    card.append(day, dateLabel, icon, condition, temps);
    forecastEl.append(card);
  });
}

// Display weather data
function renderWeather(city, data) {
  const currentInfo = getWeatherInfo(
    data.current.weather_code
  );

  const todayHigh = data.daily.temperature_2m_max[0];
  const todayLow = data.daily.temperature_2m_min[0];

  const today = new Date();

  document.getElementById('location').textContent =
    [city.name, city.country].filter(Boolean).join(', ');

  document.getElementById('currentDate').textContent =
    today.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    });

  document.getElementById('currentIcon').textContent =
    currentInfo.icon;

  document.getElementById('temperature').textContent =
    `${Math.round(data.current.temperature_2m)}°`;

  document.getElementById('condition').textContent =
    currentInfo.label;

  document.getElementById('highLow').textContent =
    `${Math.round(todayHigh)}° / ${Math.round(todayLow)}°`;

  document.getElementById('timezone').textContent =
    city.timezone || data.timezone || 'Local time';

  document.getElementById('coordinates').textContent =
    `${city.latitude.toFixed(2)}, ${city.longitude.toFixed(2)}`;

  renderForecast(data.daily);

  weatherContent.hidden = false;
  welcome.hidden = true;
}

// Loading state
function setLoading(isLoading) {
  searchBtn.disabled = isLoading;
  searchBtn.textContent = isLoading ? 'Loading…' : 'Search →';
  cityInput.disabled = isLoading;
}

// Handle search form
form.addEventListener('submit', async function (event) {
  event.preventDefault();

  const name = cityInput.value.trim();

  if (!name) {
    statusEl.textContent = 'Type a city name to search.';
    statusEl.className = 'status error';
    cityInput.focus();
    return;
  }

  setLoading(true);

  statusEl.textContent = 'Loading weather…';
  statusEl.className = 'status';

  try {
    const city = await findCity(name);

    const weather = await getWeather(
      city.latitude,
      city.longitude
    );

    renderWeather(city, weather);

    localStorage.setItem('skycastLastCity', name);

    statusEl.textContent = `Weather loaded for ${city.name}.`;
    statusEl.className = 'status success';

  } catch (error) {

    statusEl.textContent =
      error instanceof TypeError
        ? 'Network problem. Check your connection and try again.'
        : error.message;

    statusEl.className = 'status error';

  } finally {
    setLoading(false);
  }
});

// Restore last searched city
const savedCity = localStorage.getItem('skycastLastCity');

if (savedCity) {
  cityInput.value = savedCity;

  form.dispatchEvent(
    new Event('submit', { cancelable: true })
  );
}