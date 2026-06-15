const apiKey = "1750f109cc269927ed07280070b4f297"; 
const unsplashKey = "ia_2uCvlRo3jd2HHt0XAbCAWniO89scK-qdPBpJL39Q"; 

async function suggestCities(query) {
  const suggestionsBox = document.getElementById("suggestions");
  if (query.length < 1) {
    suggestionsBox.innerHTML = "";
    return;
  }

  const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${apiKey}`;
  const response = await fetch(geoUrl);
  const cities = await response.json();

  suggestionsBox.innerHTML = cities.map(city => 
    `<div onclick="selectCity('${city.name}, ${city.country}')">${city.name}, ${city.country}</div>`
  ).join("");
}

function selectCity(city) {
  document.getElementById("cityInput").value = city;
  document.getElementById("suggestions").innerHTML = "";
}

async function getWeather() {
  const city = document.getElementById("cityInput").value;
  const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
  const imageUrl = `https://api.unsplash.com/search/photos?query=${city}&client_id=${unsplashKey}`;

  try {
    const [weatherRes, imageRes] = await Promise.all([
      fetch(weatherUrl),
      fetch(imageUrl)
    ]);

    if (!weatherRes.ok) throw new Error("City not found");
    const weatherData = await weatherRes.json();
    const imageData = await imageRes.json();
    const cityImage = imageData.results[0]?.urls?.regular;

    const display = document.getElementById("weatherDisplay");
    display.classList.remove("off");
    display.style.backgroundImage = cityImage ? `url(${cityImage})` : "none";
    display.style.backgroundSize = "cover";
    display.style.backgroundPosition = "center";

    display.innerHTML = `
      <div class="tv-overlay">
        <h2>${weatherData.name}</h2>
        <p>🌡️ Temp: ${weatherData.main.temp} °C</p>
        <p>Feels Like: ${weatherData.main.feels_like} °C</p>
        <p>💧 Humidity: ${weatherData.main.humidity}%</p>
        <p>🌬️ Wind: ${weatherData.wind.speed} m/s</p>
        <p>☁️ Condition: ${weatherData.weather[0].description}</p>
        <p class="recommendation">${
          weatherData.main.temp > 25 ? "Wear a light outfit 😎" : "Keep warm 🧣"
        }</p>
        <p class="credit">(Photo by ${imageData.results[0]?.user?.name} on Unsplash)</p>
      </div>
    `;
  } catch (error) {
    document.getElementById("weatherDisplay").innerHTML = `<p style="color:red;">❌ ${error.message}</p>`;
  }
}
