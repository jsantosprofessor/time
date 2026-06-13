const apiKey = '01ef2694c7ffb1b80307deafc1a9e7a1'; // Substitua pela sua chave real

// Seleção de Elementos DOM
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const geoBtn = document.getElementById('geo-btn');
const weatherCard = document.getElementById('weather-card');
const infoMsg = document.getElementById('info-msg');

let currentTempCelsius = 0;
let isCelsius = true;

// Eventos de Busca
searchBtn.addEventListener('click', () => fetchWeather(searchInput.value));
searchInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') fetchWeather(searchInput.value);
});

// Evento de Geolocalização
geoBtn.addEventListener('click', () => {
    if (navigator.geolocation) {
        infoMsg.textContent = "Buscando localização...";
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                fetchWeatherByCoords(latitude, longitude);
            },
            () => {
                showError("Acesso à localização negado.");
            }
        );
    } else {
        showError("Geolocalização não suportada pelo navegador.");
    }
});

// Alternador de Unidades (°C / °F)
document.getElementById('unit-c').addEventListener('click', (e) => toggleUnit(true, e.target));
document.getElementById('unit-f').addEventListener('click', (e) => toggleUnit(false, e.target));

// Função Principal: Buscar por Nome de Cidade
async function fetchWeather(city) {
    if (!city.trim()) return;
    clearError();
    
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric&lang=pt_br`;
    
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error("Cidade não encontrada");
        const data = await response.json();
        displayWeather(data);
    } catch (error) {
        showError(error.message);
    }
}

// Buscar por Coordenadas GPS
async function fetchWeatherByCoords(lat, lon) {
    clearError();
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=pt_br`;
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        displayWeather(data);
    } catch (error) {
        showError("Erro ao obter clima por localização.");
    }
}

// Renderizar Dados na Tela com Animação
function displayWeather(data) {
    // Reset do card para reiniciar a animação de FadeIn
    weatherCard.style.display = 'none';
    setTimeout(() => {
        document.getElementById('city-name').textContent = `${data.name}, ${data.sys.country}`;
        
        // Salva a temperatura base em Celsius
        currentTempCelsius = data.main.temp;
        updateTemperatureDisplay();

        document.getElementById('description').textContent = data.weather[0].description;
        document.getElementById('humidity').textContent = `${data.main.humidity}%`;
        document.getElementById('wind-speed').textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
        
        // Ícone customizado
        const iconCode = data.weather[0].icon;
        document.getElementById('weather-icon').src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
        
        weatherCard.style.display = 'block';
    }, 50);
}

// Atualizar exibição com base na unidade selecionada
function updateTemperatureDisplay() {
    const tempElement = document.getElementById('temperature');
    if (isCelsius) {
        tempElement.textContent = `${Math.round(currentTempCelsius)}°C`;
    } else {
        const fahrenheit = (currentTempCelsius * 9/5) + 32;
        tempElement.textContent = `${Math.round(fahrenheit)}°F`;
    }
}

// Gerenciar Alternância de Classes do Botão C/F
function toggleUnit(toCelsius, element) {
    if (isCelsius === toCelsius) return;
    isCelsius = toCelsius;
    
    document.querySelectorAll('.unit-toggle span').forEach(span => span.classList.remove('active'));
    element.classList.add('active');
    
    if (weatherCard.style.display === 'block') {
        updateTemperatureDisplay();
    }
}

// Funções de Feedback Visual de Erros
function showError(msg) {
    infoMsg.textContent = msg;
    weatherCard.style.display = 'none';
}

function clearError() {
    infoMsg.textContent = "";
}