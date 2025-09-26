document.addEventListener('DOMContentLoaded', () => {
    // Attempt to get the user's location on load
    getGeolocation();
    
    // Setup form submission listener
    document.getElementById('report-form').addEventListener('submit', handleReportSubmit);
});

/**
 * Attempts to get the user's current GPS location.
 */
function getGeolocation() {
    const statusElement = document.getElementById('geolocation-status');
    
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                // Success: Set coordinates
                document.getElementById('latitude').value = position.coords.latitude.toFixed(6);
                document.getElementById('longitude').value = position.coords.longitude.toFixed(6);
                
                statusElement.textContent = 'Location Acquired. Ready to report.';
                statusElement.style.color = '#10b981'; // Green
            },
            (error) => {
                // Failure
                console.error("Geolocation Error:", error);
                document.getElementById('latitude').value = '0.000000';
                document.getElementById('longitude').value = '0.000000';
                statusElement.textContent = 'Error getting GPS. Please enter manually if possible.';
                statusElement.style.color = '#ef4444'; // Red
            }, 
            {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0
            }
        );
    } else {
        statusElement.textContent = 'Geolocation not supported by this browser.';
        statusElement.style.color = '#ef4444'; // Red
    }
}

/**
 * Handles form submission and simulates adding data to the central source.
 */
function handleReportSubmit(e) {
    e.preventDefault();

    const lat = parseFloat(document.getElementById('latitude').value);
    const lng = parseFloat(document.getElementById('longitude').value);
    const type = document.getElementById('wasteType').value;
    const desc = document.getElementById('description').value.trim();

    if (isNaN(lat) || isNaN(lng) || !desc || (lat === 0 && lng === 0)) {
        alert('Error: Please ensure location is valid and the description is filled.');
        return;
    }

    const newReport = {
        id: Math.floor(Date.now() / 1000),
        lat: lat,
        lng: lng,
        type: type,
        desc: desc,
        date: new Date().toLocaleString()
    };
    
    // ADVANCED SIMULATION: In a real MNC setup, this would be an API POST request.
    // For this client-side demo, we use localStorage to pass data between pages (Fix 1 & 2)
    let reports = JSON.parse(localStorage.getItem('reviveNetReports')) || [];
    reports.push(newReport);
    localStorage.setItem('reviveNetReports', JSON.stringify(reports));

    alert(`Report #${newReport.id} Submitted Successfully! Waste Type: ${newReport.type}. Redirecting to Map...`);
    
    // Redirect to map to see the new report
    window.location.href = 'map.html';
}