let currentUser = null;
let currentUserType = 'user'; // 'user' or 'owner'
let currentOwnerId = null;

// ============= AUTH MODE SWITCHING =============

function switchAuthMode(mode) {
    currentUserType = mode;
    document.querySelectorAll('.type-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    if (mode === 'user') {
        document.getElementById('user-auth').style.display = 'block';
        document.getElementById('owner-auth').style.display = 'none';
    } else if (mode === 'owner') {
        document.getElementById('user-auth').style.display = 'none';
        document.getElementById('owner-auth').style.display = 'block';
    }
}

// ============= USER FUNCTIONS =============

function registerUser() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    
    if (!username || !password) {
        showMessage('Username and password required!', 'error');
        return;
    }
    
    fetch('/register-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, email, phone })
    })
    .then(res => res.json())
    .then(data => {
        showMessage(data.message, data.success ? 'success' : 'error');
        if (data.success) {
            setTimeout(() => {
                document.getElementById('username').value = '';
                document.getElementById('password').value = '';
            }, 1000);
        }
    });
}

function loginUser() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (!username || !password) {
        showMessage('Username and password required!', 'error');
        return;
    }
    
    // Secret intercept for Admin Login
    if (username === 'admin') {
        loginAdmin(username, password);
        return;
    }
    
    fetch('/login-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            currentUser = data.username;
            currentUserType = 'user';
            showUserApp();
        } else {
            showMessage(data.message, 'error');
        }
    });
}

// ============= OWNER FUNCTIONS =============

function registerOwner() {
    const username = document.getElementById('owner-username').value;
    const password = document.getElementById('owner-password').value;
    const email = document.getElementById('owner-email').value;
    const phone = document.getElementById('owner-phone').value;
    const company_name = document.getElementById('owner-company').value;
    
    if (!username || !password) {
        showMessage('Username and password required!', 'error');
        return;
    }
    
    fetch('/register-owner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, email, phone, company_name })
    })
    .then(res => res.json())
    .then(data => {
        showMessage(data.message, data.success ? 'success' : 'error');
        if (data.success) {
            setTimeout(() => {
                document.getElementById('owner-username').value = '';
                document.getElementById('owner-password').value = '';
            }, 1000);
        }
    });
}

function loginOwner() {
    const username = document.getElementById('owner-username').value;
    const password = document.getElementById('owner-password').value;
    
    if (!username || !password) {
        showMessage('Username and password required!', 'error');
        return;
    }
    
    fetch('/login-owner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            currentUser = data.username;
            currentOwnerId = data.owner_id;
            currentUserType = 'owner';
            showOwnerDashboard();
        } else {
            showMessage(data.message, 'error');
        }
    });
}

// ============= UI FUNCTIONS =============

function showUserApp() {
    document.getElementById('auth-section').style.display = 'none';
    document.getElementById('app-section').style.display = 'block';
    document.getElementById('owner-section').style.display = 'none';
    document.getElementById('welcome-msg').textContent = `Welcome, ${currentUser}! 🎉`;
    loadBookings();
}

function showOwnerDashboard() {
    document.getElementById('auth-section').style.display = 'none';
    document.getElementById('app-section').style.display = 'none';
    document.getElementById('owner-section').style.display = 'block';
    document.getElementById('owner-welcome').textContent = `Welcome, Owner ${currentUser}! 👨‍💼`;
    loadOwnerVehicles();
}

function logout() {
    currentUser = null;
    currentOwnerId = null;
    currentUserType = 'user';
    clearAllInputs();
    document.getElementById('auth-section').style.display = 'block';
    document.getElementById('app-section').style.display = 'none';
    document.getElementById('owner-section').style.display = 'none';
    document.getElementById('admin-section').style.display = 'none';
    showMessage('', '');
}

function showMessage(message, type) {
    const msgElement = document.getElementById('auth-message');
    msgElement.textContent = message;
    msgElement.className = 'message ' + type;
    msgElement.style.display = message ? 'block' : 'none';
}

function clearAllInputs() {
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    document.getElementById('email').value = '';
    document.getElementById('phone').value = '';
    document.getElementById('owner-username').value = '';
    document.getElementById('owner-password').value = '';
    document.getElementById('owner-email').value = '';
    document.getElementById('owner-phone').value = '';
    document.getElementById('owner-company').value = '';
}

// ============= VOICE SEARCH FUNCTIONS =============

function searchByVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert('Speech Recognition not supported. Please use Chrome or Edge.');
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    const sourceInput = document.getElementById('source');
    const destInput = document.getElementById('destination');

    recognition.onstart = () => console.log('Listening...');

    recognition.onresult = (event) => {
        const text = event.results[0][0].transcript.trim();
        console.log('Heard:', text);

        // Try to parse combined phrases like 'Delhi to Dehradun' or 'from Delhi to Dehradun'
        const parsed = parseRouteFromText(text);
        if (parsed) {
            sourceInput.value = parsed.source;
            destInput.value = parsed.destination;
            searchVehicles();
            return;
        }

        // If one field is empty, fill it and prompt for the other
        if (!sourceInput.value) {
            sourceInput.value = text;
            // ask for destination next
            setTimeout(() => recognition.start(), 300);
            return;
        }

        if (!destInput.value) {
            destInput.value = text;
            searchVehicles();
            return;
        }
    };

    // Start recognition
    recognition.start();
}


function parseRouteFromText(text) {
    // normalize
    const t = text.toLowerCase().replace(/\s+/, ' ').trim();
    // patterns: 'a to b', 'from a to b', 'a - b', 'a to b via ...' (take first two)
    let parts = null;

    if (t.includes(' to ')) {
        parts = t.split(' to ');
    } else if (t.includes('-')) {
        parts = t.split('-');
    } else if (t.includes(' from ')) {
        // 'from a to b' -> handle specially
        const m = t.match(/from\s+(.+)\s+to\s+(.+)/);
        if (m) parts = [m[1], m[2]];
    }

    if (parts && parts.length >= 2) {
        const source = parts[0].trim().replace(/^from\s+/,'');
        const destination = parts[1].trim().split(' ')[0] ? parts[1].trim() : '';
        return { source: capitalizeEach(source), destination: capitalizeEach(destination) };
    }
    return null;
}

function capitalizeEach(s) {
    return s.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

// ============= VEHICLE SEARCH =============

function searchVehicles() {
    const source = document.getElementById('source').value.trim();
    const destination = document.getElementById('destination').value.trim();
    
    if (!source || !destination) {
        // try to parse if the source contains 'to' or '-' from voice single utterance
        if (source && (source.toLowerCase().includes(' to ') || source.includes('-'))) {
            const parsed = parseRouteFromText(source);
            if (parsed) {
                document.getElementById('source').value = parsed.source;
                document.getElementById('destination').value = parsed.destination;
            }
        }
    }

    const src = document.getElementById('source').value.trim();
    const dst = document.getElementById('destination').value.trim();
    if (!src || !dst) {
        document.getElementById('results-display').innerHTML = '<p style="color: red;">Please enter both source and destination!</p>';
        return;
    }
    
    document.getElementById('results-display').innerHTML = '<p>Searching...</p>';
    
    fetch('/search-route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: src, destination: dst })
    })
    .then(res => res.json())
    .then(data => {
        if (data.vehicles && data.vehicles.length > 0) {
            displayVehicles(data.vehicles);
        } else {
            document.getElementById('results-display').innerHTML = `<p style="color: red;">${data.message}</p>`;
        }
    })
    .catch(err => {
        document.getElementById('results-display').innerHTML = '<p style="color: red;">Error searching vehicles!</p>';
        console.error(err);
    });
}

function displayVehicles(vehicles) {
    // Group by vehicle type
    const grouped = {};
    vehicles.forEach(v => {
        if (!grouped[v.vehicle_type]) grouped[v.vehicle_type] = [];
        grouped[v.vehicle_type].push(v);
    });
    
    let html = '';
    
    for (const [type, typeVehicles] of Object.entries(grouped)) {
        html += `<h4>${type.toUpperCase()} 🚌</h4>`;
        html += '<div class="vehicle-grid">';
        
        typeVehicles.forEach(v => {
            html += `
                <div class="vehicle-card">
                    <h5>${v.name || v.vehicle_type}</h5>
                    <p><strong>Vehicle ID:</strong> ${v.vehicle_id}</p>
                    <p><strong>Capacity:</strong> ${v.capacity} persons</p>
                    <p><strong>Morning:</strong> ${v.morning_time}</p>
                    <p><strong>Evening:</strong> ${v.evening_time}</p>
                    <p><strong>Fare:</strong> ₹${v.fare}</p>
                    <p><strong>Distance:</strong> ${v.distance} km</p>
                    <p><strong>Duration:</strong> ${v.duration} hours</p>
                    <p><strong>Registration:</strong> ${v.registration_number || 'N/A'}</p>
                    <button onclick="bookVehicle('${v.vehicle_id}', '${v.route_id}', '${v.name || v.vehicle_type}', '${v.fare}')" class="btn btn-success">Book Now</button>
                </div>
            `;
        });
        
        html += '</div>';
    }
    
    document.getElementById('results-display').innerHTML = html;
}

// ============= BOOKING =============

function bookVehicle(vehicleId, routeId, vehicleName, fare) {
    if (!currentUser) {
        alert('Please login first!');
        return;
    }
    
    if (!confirm(`Your total fare is ₹${fare}. Do you want to proceed with booking?`)) {
        return;
    }
    
    fetch('/book-vehicle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            username: currentUser,
            vehicle_id: vehicleId,
            route_id: routeId
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert(`✅ ${data.message}\nBooking ID: ${data.booking_id}`);
            loadBookings();
        } else {
            alert('❌ Booking failed!');
        }
    });
}

// ============= AI RECOMMENDATIONS =============

function getOptimalRoute() {
    const source = document.getElementById('source').value.trim();
    const destination = document.getElementById('destination').value.trim();
    
    if (!source || !destination) {
        document.getElementById('recommendations-display').innerHTML = '<p style="color: red;">Enter source and destination first!</p>';
        return;
    }
    
    fetch('/ai-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source, destination })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            document.getElementById('recommendations-display').innerHTML = `
                <div class="recommendation-box">
                    <h4>✨ Optimal Route Found</h4>
                    <p><strong>From:</strong> ${data.data.optimal_route.source}</p>
                    <p><strong>To:</strong> ${data.data.optimal_route.destination}</p>
                    <p><strong>Distance:</strong> ${data.data.data.distance_km} km</p>
                    <p><strong>Duration:</strong> ${data.data.data.duration_hours} hours</p>
                    <p><strong>Recommendation:</strong> ${data.data.recommendation}</p>
                </div>
            `;
        }
    });
}

function calculateArrival() {
    const source = document.getElementById('source').value.trim();
    const destination = document.getElementById('destination').value.trim();
    
    if (!source || !destination) {
        document.getElementById('recommendations-display').innerHTML = '<p style="color: red;">Enter source and destination first!</p>';
        return;
    }
    
    const departureTime = prompt('Enter departure time (HH:MM):', '06:00');
    if (!departureTime) return;
    
    // Find duration from any available vehicle
    fetch('/get-all-routes', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
    })
    .then(res => res.json())
    .then(data => {
        const route = data.routes.find(r => 
            r.source.toLowerCase() === source.toLowerCase() && 
            r.destination.toLowerCase() === destination.toLowerCase()
        );
        
        if (route) {
            fetch('/calculate-arrival', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    departure_time: departureTime,
                    duration_hours: parseFloat(route.estimated_duration_hours),
                    source,
                    destination
                })
            })
            .then(res => res.json())
            .then(resp => {
                document.getElementById('recommendations-display').innerHTML = `
                    <div class="recommendation-box">
                        <h4>⏰ Arrival Time Calculator</h4>
                        <p><strong>Depart from ${source} at:</strong> ${resp.departure_time}</p>
                        <p><strong>Arrival at ${destination}:</strong> ${resp.arrival_time}</p>
                        <p><strong>Journey Duration:</strong> ${resp.duration_hours} hours</p>
                        <p>${resp.message}</p>
                    </div>
                `;
            });
        } else {
            document.getElementById('recommendations-display').innerHTML = '<p style="color: red;">Route not found!</p>';
        }
    });
}

// ============= BOOKINGS & HISTORY =============

function loadBookings() {
    if (!currentUser) return;
    
    fetch(`/bookings/${currentUser}`)
    .then(res => res.json())
    .then(data => {
        const bookingsDiv = document.getElementById('bookings-display');
        
        if (data.bookings.length === 0) {
            bookingsDiv.innerHTML = '<p>No bookings yet. Search and book a vehicle!</p>';
            return;
        }
        
        bookingsDiv.innerHTML = data.bookings
            .reverse()
            .map(item => `
                <div class="booking-item" style="${item.status === 'cancelled' ? 'border-color: red; opacity: 0.7;' : ''}">
                    <p><strong>Booking ID:</strong> ${item.booking_id}</p>
                    <p><strong>Vehicle:</strong> ${item.vehicle_id}</p>
                    <p><strong>Status:</strong> <span style="${item.status === 'cancelled' ? 'color: red;' : 'color: green;'}">${item.status}</span></p>
                    <p><strong>Date:</strong> ${item.booking_date}</p>
                    ${item.status === 'confirmed' ? `<button onclick="cancelBooking('${item.booking_id}')" class="btn btn-small" style="background-color: red; margin-top: 5px;">Cancel</button>` : ''}
                </div>
            `)
            .join('');
    });
}

function cancelBooking(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    
    fetch('/cancel-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking_id: bookingId, username: currentUser })
    })
    .then(res => res.json())
    .then(data => {
        alert(data.message);
        if (data.success) {
            loadBookings();
        }
    });
}

// ============= OWNER DASHBOARD =============

function loadOwnerVehicles() {
    if (!currentOwnerId) return;
    
    fetch(`/owner-dashboard/${currentOwnerId}`)
    .then(res => res.json())
    .then(data => {
        const ownerDiv = document.getElementById('owner-vehicles-display');
        
        if (data.vehicles.length === 0) {
            ownerDiv.innerHTML = '<p>No vehicles registered. Add vehicles to manage them.</p>';
            return;
        }
        
        let html = `<p><strong>Company:</strong> ${data.owner_info.company_name || 'N/A'}</p>`;
        html += `<p><strong>Total Vehicles:</strong> ${data.vehicle_count}</p><hr>`;
        
        html += '<div class="vehicle-grid">';
        data.vehicles.forEach(v => {
            html += `
                <div class="vehicle-card">
                    <h5>${v.vehicle_type.toUpperCase()}</h5>
                    <p><strong>Vehicle ID:</strong> ${v.vehicle_id}</p>
                    <p><strong>Route:</strong> ${v.route_id}</p>
                    <p><strong>Capacity:</strong> ${v.capacity}</p>
                    <p><strong>Fare/km:</strong> ₹${v.fare_per_km}</p>
                </div>
            `;
        });
        html += '</div>';
        
        ownerDiv.innerHTML = html;
    });
}

function addVehicle() {
    if (!currentOwnerId) {
        alert('Please login as owner first');
        return;
    }

    const vehicle_type = document.getElementById('add-vehicle-type').value;
    const route_id = document.getElementById('add-route-id').value.trim();
    const capacity = parseInt(document.getElementById('add-capacity').value) || 4;
    const fare_per_km = parseFloat(document.getElementById('add-fare').value) || 5.0;
    const base_fare = parseFloat(document.getElementById('add-base-fare').value) || 50;
    const registration_number = document.getElementById('add-registration').value.trim();
    const name = document.getElementById('add-name').value.trim();

    if (!route_id) {
        alert('Please enter Route ID (e.g., R001)');
        return;
    }

    fetch('/add-vehicle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ owner_id: currentOwnerId, vehicle_type, route_id, capacity, fare_per_km, base_fare, registration_number, name })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert('Vehicle added successfully: ' + data.vehicle_id);
            // clear inputs
            document.getElementById('add-route-id').value = '';
            document.getElementById('add-capacity').value = '';
            document.getElementById('add-fare').value = '';
            document.getElementById('add-base-fare').value = '';
            document.getElementById('add-registration').value = '';
            document.getElementById('add-name').value = '';
            loadOwnerVehicles();
        } else {
            alert('Failed to add vehicle: ' + data.message);
        }
    })
    .catch(err => {
        console.error(err);
        alert('Error adding vehicle');
    });
}

// ============= ADMIN DASHBOARD =============

function loginAdmin(username, password) {
    if (!username || !password) {
        showMessage('Username and password required!', 'error');
        return;
    }
    
    fetch('/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            currentUser = username;
            currentUserType = 'admin';
            showAdminDashboard();
        } else {
            showMessage(data.message, 'error');
        }
    });
}

function showAdminDashboard() {
    document.getElementById('auth-section').style.display = 'none';
    document.getElementById('app-section').style.display = 'none';
    document.getElementById('owner-section').style.display = 'none';
    document.getElementById('admin-section').style.display = 'block';
    document.getElementById('admin-welcome').textContent = `Welcome, Administrator! 🛡️`;
    loadAllBookings();
    loadAllUsers();
}

function loadAllBookings() {
    fetch('/admin/all-bookings')
    .then(res => res.json())
    .then(data => {
        const div = document.getElementById('admin-bookings-display');
        if (!data.bookings || data.bookings.length === 0) {
            div.innerHTML = '<p>No bookings in system.</p>';
            return;
        }
        div.innerHTML = data.bookings.map(b => `
            <div class="booking-item" style="margin-bottom: 10px; border: 1px solid #ccc; padding: 10px; border-radius: 4px;">
                <p><strong>ID:</strong> ${b.booking_id} | <strong>User:</strong> ${b.user}</p>
                <p><strong>Route:</strong> ${b.route_id} | <strong>Vehicle:</strong> ${b.vehicle_id}</p>
                <p><strong>Status:</strong> <span style="font-weight:bold; color:${b.status==='cancelled'?'red':'green'}">${b.status}</span> | <strong>Date:</strong> ${b.booking_date}</p>
            </div>
        `).join('');
    });
}

function loadAllUsers() {
    fetch('/admin/all-users')
    .then(res => res.json())
    .then(data => {
        const div = document.getElementById('admin-users-display');
        let html = `<h4>Standard Users (${data.users.length})</h4>`;
        html += data.users.map(u => `<p>🧑 ${u.username} (${u.email || 'No email'})</p>`).join('');
        html += `<h4 style="margin-top: 10px;">Owners (${data.owners.length})</h4>`;
        html += data.owners.map(o => `<p>🏢 ${o.username} - ${o.company_name || 'No company'} (ID: ${o.owner_id})</p>`).join('');
        div.innerHTML = html;
    });
}

function addNewRoute() {
    const source = document.getElementById('admin-route-source').value;
    const dest = document.getElementById('admin-route-dest').value;
    const dist = document.getElementById('admin-route-dist').value;
    
    if(!source || !dest || !dist) {
        alert("Please fill all fields");
        return;
    }
    
    fetch('/admin/add-route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: source, destination: dest, distance_km: dist })
    })
    .then(res => res.json())
    .then(data => {
        if(data.success) {
            alert('Route added successfully! ID: ' + data.route_id);
            document.getElementById('admin-route-source').value = '';
            document.getElementById('admin-route-dest').value = '';
            document.getElementById('admin-route-dist').value = '';
        } else {
            alert('Error adding route: ' + data.message);
        }
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    switchAuthMode('user');
});
