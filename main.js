import L from 'leaflet';
import terminator from '@joergdietrich/leaflet.terminator';

// Initialize Map
const map = L.map('map', {
  center: [64.5, 26.0], // Center of Finland
  zoom: 5,
  zoomControl: false // Move zoom control if needed to not clash with UI
});

L.control.zoom({
  position: 'topright'
}).addTo(map);

// Add stunning baseline tiles
// CartoDB Voyager is a beautiful base that looks great with Day/Night terminators
const tileLayerUrl = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
const attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

L.tileLayer(tileLayerUrl, {
  attribution: attribution,
  maxZoom: 19
}).addTo(map);

// Add the Day/Night Terminator plugin
// Shows background light if it is day or dark if it is night or between them at the same time!
const dayNightTerminator = terminator({
  fillOpacity: 0.45,
  color: '#000000',
  weight: 2
}).addTo(map);

// Keep the terminator updated every minute
setInterval(() => {
  dayNightTerminator.setTime();
}, 60000); // Update every minute

// Finland Bounding Box for OpenSky Network
const FINLAND_BBOX = {
  lamin: 59.5,
  lomin: 20.0,
  lamax: 70.1,
  lomax: 31.6
};

// UI Elements
const totalCountEl = document.getElementById('total-count');
const flightListEl = document.getElementById('flight-list');
const refreshBtn = document.getElementById('refresh-btn');
const flightCountHeaderEl = document.getElementById('flight-count');

// Store map markers
let flightMarkers = {};
let isRequesting = false;

// Custom SVG Plane Icon
function createPlaneIcon(heading) {
  // SVG of a sleek airplane
  return L.divIcon({
    html: `
      <div style="transform: rotate(${heading || 0}deg);" class="plane-icon">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28" fill="#ef4444" stroke="#991b1b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.2-1.1.6L3 8l6 4-4 4-2.8-.9c-.4-.1-.8.2-1 .6L1 17l4.5 1.5L7 23l1.2-.2c.4-.2.7-.6.6-1L8 19l4-4 4 6 2.3-.7c.4-.2.7-.6.6-1.1z" />
        </svg>
      </div>
    `,
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14]
  });
}

// Fetch Flight Data
async function fetchFlights() {
  if (isRequesting) return;
  isRequesting = true;
  refreshBtn.classList.add('loading');
  
  try {
    const response = await fetch(`https://opensky-network.org/api/states/all?lamin=${FINLAND_BBOX.lamin}&lomin=${FINLAND_BBOX.lomin}&lamax=${FINLAND_BBOX.lamax}&lomax=${FINLAND_BBOX.lomax}`);
    if (!response.ok) {
      if(response.status === 429) {
          throw new Error('Rate limit exceeded. Please wait.');
      }
      throw new Error('Failed to fetch flight data');
    }
    
    const data = await response.json();
    processFlightData(data.states || []);
  } catch (error) {
    console.error('Error fetching data:', error);
    flightCountHeaderEl.textContent = 'Error fetching data';
  } finally {
    isRequesting = false;
    refreshBtn.classList.remove('loading');
  }
}

// Stats UI Elements
const avgAltitudeEl = document.getElementById('avg-altitude');
const avgSpeedEl = document.getElementById('avg-speed');
const originListEl = document.getElementById('origin-list');

// UI Elements for Plane Details
const defaultStatsView = document.getElementById('default-stats-view');
const planeDetailsView = document.getElementById('plane-details-view');
const detailCallsign = document.getElementById('detail-callsign');
const detailCountry = document.getElementById('detail-country');
const detailAltitude = document.getElementById('detail-altitude');
const detailVelocity = document.getElementById('detail-velocity');
const detailHeading = document.getElementById('detail-heading');
const detailImage = document.getElementById('detail-image');
const imageLoading = document.getElementById('image-loading');
const aviationStory = document.getElementById('aviation-story');
const closeDetailBtn = document.getElementById('close-detail-btn');
const cloudsToggle = document.getElementById('clouds-toggle');

const aviationStories = [
    "In 1914, the first scheduled commercial airline flight carried a single passenger across Tampa Bay.",
    "At cruising altitude, the outside air temperature is around -50°C (-58°F)!",
    "The Concorde still holds the record for the fastest trans-Atlantic passenger flight in just under 3 hours.",
    "An average commercial jet uses about one gallon of fuel every second.",
    "The wings of an airplane are shaped so that air travels faster over the top, creating 'lift'.",
    "The 'black box' on an airplane gets its name from history, but today it is painted bright orange.",
    "A Boeing 747 is made up of approximately six million different parts.",
    "Most airplanes are painted white to reflect sunlight and keep the cabin cool.",
    "At any given minute, there are roughly half a million people airborne globally.",
    "The longest recorded single nonstop commercial flight lasted over 19 hours."
];

// Back to Stats View
closeDetailBtn.addEventListener('click', () => {
    planeDetailsView.style.display = 'none';
    defaultStatsView.style.display = 'block';
});

// Function to show plane details
function openPlaneDetails(icao24, callsign, country, altitude, velocity, heading) {
    detailCallsign.textContent = callsign;
    detailCountry.textContent = country;
    detailAltitude.textContent = altitude;
    detailVelocity.textContent = velocity;
    detailHeading.textContent = Math.round(heading) + '°';
    
    // Reset image state
    detailImage.style.display = 'none';
    detailImage.src = '';
    imageLoading.textContent = 'Searching photos...';
    imageLoading.style.display = 'block';

    // Set a random aviation story
    const randomStory = aviationStories[Math.floor(Math.random() * aviationStories.length)];
    aviationStory.textContent = randomStory;

    // Fetch plane image using ICAO24 hex code
    fetch(`https://api.planespotters.net/pub/photos/hex/${icao24}`)
        .then(res => res.json())
        .then(data => {
            if (data.photos && data.photos.length > 0) {
                detailImage.src = data.photos[0].thumbnail_large.src;
                detailImage.onload = () => {
                    imageLoading.style.display = 'none';
                    detailImage.style.display = 'block';
                };
            } else {
                imageLoading.textContent = 'No photo available';
            }
        })
        .catch(err => {
            imageLoading.textContent = 'No photo available';
        });

    defaultStatsView.style.display = 'none';
    planeDetailsView.style.display = 'flex';
    planeDetailsView.style.flexDirection = 'column';
    planeDetailsView.style.height = '100%';
}

// Map layer for Rainviewer radar
let radarLayer = null;

async function updateRadar() {
    if (!cloudsToggle.checked) {
        if (radarLayer) map.removeLayer(radarLayer);
        return;
    }
    
    try {
        const res = await fetch('https://api.rainviewer.com/public/weather-maps.json');
        const data = await res.json();
        
        // Grab the most recent past frame
        if (data.radar && data.radar.past && data.radar.past.length > 0) {
            const pastFrames = data.radar.past;
            const lastFrame = pastFrames[pastFrames.length - 1]; // latest
            
            if (radarLayer) map.removeLayer(radarLayer);
            
            // color scheme 2 (standard), smooth 1, snow 1
            const radarUrl = `${data.host}${lastFrame.path}/256/{z}/{x}/{y}/2/1_1.png`;
            radarLayer = L.tileLayer(radarUrl, {
                opacity: 0.65,
                zIndex: 10
            }).addTo(map);
        }
    } catch (err) {
        console.error("Error fetching Rainviewer radar", err);
    }
}

cloudsToggle.addEventListener('change', updateRadar);

function processFlightData(states) {
  // states format according to OpenSky API
  // [0: icao24, 1: callsign, 2: origin_country, 3: time_position, 4: last_contact, 5: longitude, 6: latitude, 7: baro_altitude, 8: on_ground, 9: velocity, 10: true_track, ...]

  const currentFlights = new Set();
  let totalAltitude = 0;
  let altitudeCount = 0;
  let totalSpeed = 0;
  let speedCount = 0;
  const origins = {};

  flightListEl.innerHTML = '';
  totalCountEl.textContent = states.length;
  flightCountHeaderEl.textContent = `${states.length} Active Flights`;

  if (states.length === 0) {
    flightListEl.innerHTML = '<li class="empty-state">No flights over Finland at the moment.</li>';
    avgAltitudeEl.textContent = '0m';
    avgSpeedEl.textContent = '0km/h';
    originListEl.innerHTML = '<li class="empty-state">No data</li>';
    return;
  }

  states.forEach(flight => {
    const id = flight[0];
    const callsign = flight[1] ? flight[1].trim() : 'Unknown';
    const country = flight[2] || 'Unknown';
    const lng = flight[5];
    const lat = flight[6];
    
    // Stats calculation
    let altitudeStr = 'N/A';
    if (flight[7]) {
       totalAltitude += flight[7];
       altitudeCount++;
       altitudeStr = Math.round(flight[7]) + 'm';
    }
    
    let speedStr = 'N/A';
    if (flight[9]) {
       const speedKmh = flight[9] * 3.6;
       totalSpeed += speedKmh;
       speedCount++;
       speedStr = Math.round(speedKmh) + 'km/h';
    }

    const heading = flight[10] || 0;

    // Count origins
    origins[country] = (origins[country] || 0) + 1;

    if (!lng || !lat) return; // Skip if no position data

    currentFlights.add(id);

    // Update map markers
    if (flightMarkers[id]) {
        flightMarkers[id].setLatLng([lat, lng]);
        flightMarkers[id].setIcon(createPlaneIcon(heading));
    } else {
        const marker = L.marker([lat, lng], { icon: createPlaneIcon(heading) })
            .addTo(map);
        
        marker.on('click', () => {
             map.flyTo([lat, lng], 8, { duration: 1.5 });
             openPlaneDetails(id, callsign !== 'Unknown' ? callsign : id.toUpperCase(), country, altitudeStr, speedStr, heading);
        });
            
        flightMarkers[id] = marker;
    }

    // Update existing marker's click handler dynamically to have fresh data
    flightMarkers[id].off('click');
    flightMarkers[id].on('click', () => {
         map.flyTo([lat, lng], 8, { duration: 1.5 });
         openPlaneDetails(id, callsign !== 'Unknown' ? callsign : id.toUpperCase(), country, altitudeStr, speedStr, heading);
    });

    // Populate Sidebar Details
    const li = document.createElement('li');
    li.className = 'flight-item';
    li.innerHTML = `
      <div class="flight-id">${callsign !== 'Unknown' ? callsign : id.toUpperCase()}</div>
      <div class="flight-altitude">⇡ ${altitudeStr}</div>
      <div class="flight-country">${country}</div>
      <div class="flight-velocity">✈ ${speedStr}</div>
    `;

    // Click item to center map and open details
    li.addEventListener('click', () => {
       map.flyTo([lat, lng], 8, { duration: 1.5 });
       openPlaneDetails(id, callsign !== 'Unknown' ? callsign : id.toUpperCase(), country, altitudeStr, speedStr, heading);
    });

    flightListEl.appendChild(li);
  });

  // Remove stale markers
  Object.keys(flightMarkers).forEach(id => {
      if (!currentFlights.has(id)) {
          map.removeLayer(flightMarkers[id]);
          delete flightMarkers[id];
      }
  });

  // Update Global Stats in UI
  if (altitudeCount > 0) {
      avgAltitudeEl.textContent = Math.round(totalAltitude / altitudeCount) + 'm';
  } else {
      avgAltitudeEl.textContent = 'N/A';
  }

  if (speedCount > 0) {
      avgSpeedEl.textContent = Math.round(totalSpeed / speedCount) + 'km/h';
  } else {
      avgSpeedEl.textContent = 'N/A';
  }

  // Update Top Origins in UI
  originListEl.innerHTML = '';
  const sortedOrigins = Object.entries(origins).sort((a, b) => b[1] - a[1]).slice(0, 8); // Top 8
  sortedOrigins.forEach(([country, count]) => {
     const originLi = document.createElement('li');
     originLi.className = 'origin-item';
     originLi.innerHTML = `
        <span class="origin-name">${country}</span>
        <span class="origin-count">${count}</span>
     `;
     originListEl.appendChild(originLi);
  });
}

// Ensure resize happens properly
window.addEventListener('resize', () => {
  map.invalidateSize();
});

// Event listeners
refreshBtn.addEventListener('click', fetchFlights);

// Init fetch
fetchFlights();

// Fetch every 30 seconds
setInterval(fetchFlights, 30000);
// Update radar every 5 minutes if checked
setInterval(() => {
    if (cloudsToggle.checked) updateRadar();
}, 300000);
