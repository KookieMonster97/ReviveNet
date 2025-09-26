/**
 * ReviveNet Core Application Logic (app.js)
 * * Handles client-side data simulation (localStorage), geolocation, 
 * map rendering, and dashboard updates across different HTML pages.
 */

// --- Data Management Functions ---

/**
 * Retrieves all incident reports, simulating a database fetch.
 * @returns {Array} An array of report objects.
 */
function getReports() {
    return JSON.parse(localStorage.getItem('reviveNetReports')) || [
        // Default sample data for first-time load
        { id: 100, lat: 28.6139, lng: 77.2090, type: 'Construction Debris', desc: 'Large structure collapse debris.', date: new Date().toLocaleString() },
        { id: 101, lat: 19.0760, lng: 72.8777, type: 'Hazardous Materials', desc: 'Oil drums floating near port area.', date: new Date().toLocaleString() }
    ];
}

/**
 * Adds a new report object to the simulated database (localStorage).
 * @param {object} newReport - The incident data object.
 */
function saveReport(newReport) {
    let reports = getReports();
    reports.push(newReport);
    localStorage.setItem('reviveNetReports', JSON.stringify(reports));
}

// --- Geolocation Functions (Used by report.html) ---

/**
 * Attempts to get the user's current GPS location and fill form fields.
 */
function getGeolocation() {
    const statusElement = document.getElementById('geolocation-status');
    const latField = document.getElementById('latitude');
    const lngField = document.getElementById('longitude');
    
    if (navigator.geolocation) {
        statusElement.textContent = 'Getting high-accuracy GPS location...';
        statusElement.style.color = '#facc15';

        navigator.geolocation.getCurrentPosition(
            (position) => {
                latField.value = position.coords.latitude.toFixed(6);
                lngField.value = position.coords.longitude.toFixed(6);
                statusElement.textContent = 'Location Acquired. Ready to report.';
                statusElement.style.color = '#10b981';
            },
            (error) => {
                console.error("Geolocation Error:", error);
                latField.value = '0.000000';
                lngField.value = '0.000000';
                statusElement.textContent = 'Error getting GPS. Enter location manually or try again.';
                statusElement.style.color = '#ef4444';
            }, 
            {
                enableHighAccuracy: true,
                timeout: 7000,
                maximumAge: 0
            }
        );
    } else {
        statusElement.textContent = 'Geolocation not supported by this browser.';
        statusElement.style.color = '#ef4444';
    }
}

/**
 * Handles form submission: validates, saves data, and redirects.
 */
function handleReportSubmit(e) {
    e.preventDefault();

    const lat = parseFloat(document.getElementById('latitude').value);
    const lng = parseFloat(document.getElementById('longitude').value);
    const type = document.getElementById('wasteType').value;
    const desc = document.getElementById('description').value.trim();

    if (isNaN(lat) || isNaN(lng) || !desc || (lat === 0 && lng === 0)) {
        alert('Validation Error: Ensure a valid location is acquired and the description is filled.');
        return;
    }

    const newReport = {
        id: Math.floor(Date.now() / 1000), // Unique ID
        lat: lat,
        lng: lng,
        type: type,
        desc: desc,
        date: new Date().toLocaleString()
    };
    
    saveReport(newReport);
    
    alert(`Report #${newReport.id} submitted! Status: Added to dashboard and map. Redirecting...`);
    window.location.href = 'map.html';
}

// --- Map Functions (Used by map.html) ---

function initMap() {
    // Center map on India as an initial view
    const map = L.map('map').setView([22.351114, 78.667742], 5); 
    
    // FIX APPLIED HERE: Switched from Stadia (401 error) to CartoDB Dark Matter (open access)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        minZoom: 2,
        maxZoom: 19
    }).addTo(map);

    // This is often needed after initialization in multi-page setups to fix tile rendering
    setTimeout(() => { map.invalidateSize(); }, 400); 

    return map;
}

/**
 * Loads all reports and renders them as markers on the map.
 * @param {object} map - The Leaflet map instance.
 */
function loadReportsAndRenderMarkers(map) {
    let reports = getReports();
    let markers = [];
    
    reports.forEach(report => {
        if (report.lat && report.lng) {
            const marker = L.circleMarker([report.lat, report.lng], {
                radius: 10,
                color: '#ef4444', 
                fillColor: '#ef4444',
                fillOpacity: 0.8
            }).addTo(map);

            marker.bindPopup(`
                <div class="font-sans text-gray-900">
                    <h3 class="font-bold text-lg text-red-600">Incident #${report.id}</h3>
                    <p class="text-sm"><strong>Type:</strong> ${report.type}</p>
                    <p class="mt-2 text-sm"><strong>Details:</strong> ${report.desc}</p>
                    <p class="text-xs text-gray-500 mt-2">Reported: ${report.date}</p>
                </div>
            `);
            markers.push(marker);
        }
    });

    if (markers.length > 0) {
        const group = new L.featureGroup(markers);
        map.fitBounds(group.getBounds().pad(0.5));
    }
}

// --- Dashboard Functions (Used by dashboard.html) ---

/**
 * Fetches data and renders corporate-style report cards for the dashboard.
 */
function renderDashboardReports() {
    const reportsList = document.getElementById('reports-list');
    reportsList.innerHTML = '';
    
    let reports = getReports();
    
    if (reports.length === 0) {
        reportsList.innerHTML = '<p class="text-lg text-gray-500 col-span-full">No active incident reports found.</p>';
        return;
    }

    reports.forEach(report => {
        const card = document.createElement('div');
        card.className = 'report-card';
        card.innerHTML = `
            <div class="flex justify-between items-start">
                <h4 class="text-xl font-bold text-red-400">INCIDENT #${report.id}</h4>
                <span class="text-xs text-gray-400">Type: ${report.type}</span>
            </div>
            <p class="text-gray-300 mt-2">${report.desc}</p>
            <div class="mt-3 text-sm text-gray-500">
                <p>Coords: ${report.lat.toFixed(4)}, ${report.lng.toFixed(4)}</p>
                <p class="mt-1">Reported: ${report.date.split(',')[0]}</p>
            </div>
            <div class="mt-4">
                 <a href="map.html" class="text-indigo-400 hover:text-indigo-300 text-sm font-semibold transition duration-150">
                    View on Map →
                </a>
            </div>
        `;
        reportsList.prepend(card);
    });
}