const API_BASE = 'https://api.weatherapi.com/v1/current.json';
const API_KEY = '5d82b688c2da4f2c9be120036250808';

const form = document.getElementById('weather-form');
const cityInput = document.getElementById('city-input');
const weatherResult = document.getElementById('weather-result');
const favoritesList = document.getElementById('favorites-list');

let favorites = [];

// Load favorites from localStorage
window.addEventListener('DOMContentLoaded', () => {
  const storedFavorites = JSON.parse(localStorage.getItem('favorites'));
  if (storedFavorites) {
    favorites = storedFavorites;
    renderFavorites();
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (city) {
    weatherResult.innerHTML = `<p>Loading...</p>`;
    try {
      const data = await fetchWeather(city);
      displayWeather(data);
    } catch (err) {
      weatherResult.innerHTML = `<p>City not found or network error.</p>`;
    }
  }
});

function fetchWeather(city) {
  return fetch(`${API_BASE}?key=${API_KEY}&q=${encodeURIComponent(city)}`)
    .then(response => {
      if (!response.ok) throw new Error('Network response was not ok');
      return response.json();
    });
}

function displayWeather(data) {
  const { location, current } = data;
  weatherResult.innerHTML = `
    <h3>${location.name}, ${location.country}</h3>
    <p>
      <img src="${current.condition.icon}" alt="${current.condition.text}" />
      ${current.temp_c}°C, ${current.condition.text}
    </p>
    <button onclick="addToFavorites('${location.name}')">❤️ Add to Favorites</button>
  `;
}

function addToFavorites(city) {
  if (!favorites.includes(city)) {
    favorites.push(city);
    localStorage.setItem('favorites', JSON.stringify(favorites));
    renderFavorites();
  }
}

function removeFavorite(city) {
  favorites = favorites.filter(c => c !== city);
  localStorage.setItem('favorites', JSON.stringify(favorites));
  renderFavorites();
}

function renderFavorites() {
  favoritesList.innerHTML = '';
  favorites.forEach(city => {
    const li = document.createElement('li');
    li.className = 'favorite-item';
    li.innerHTML = `
      <span onclick="fetchWeather('${city}').then(displayWeather)">${city}</span>
      <button onclick="removeFavorite('${city}')">Remove</button>
    `;
    favoritesList.appendChild(li);
  });
}
