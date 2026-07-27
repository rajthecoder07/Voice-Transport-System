from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import csv
import os
from datetime import datetime, timedelta
import json
import pyttsx3
import threading

app = Flask(__name__, static_folder='../frontend', static_url_path='')
CORS(app)

# CSV file paths
USERS_CSV = 'data/users.csv'
OWNERS_CSV = 'data/owners.csv'
ENQUIRIES_CSV = 'data/enquiries.csv'
ROUTES_CSV = 'data/routes.csv'
VEHICLES_CSV = 'data/vehicles.csv'
BOOKINGS_CSV = 'data/bookings.csv'

# Initialize CSV files
def init_csv_files():
    if not os.path.exists(USERS_CSV):
        with open(USERS_CSV, 'w', newline='') as f:
            writer = csv.writer(f)
            writer.writerow(['username', 'password', 'email', 'phone', 'registration_date'])
    
    if not os.path.exists(OWNERS_CSV):
        with open(OWNERS_CSV, 'w', newline='') as f:
            writer = csv.writer(f)
            writer.writerow(['owner_id', 'username', 'password', 'email', 'phone', 'company_name'])
    
    if not os.path.exists(ENQUIRIES_CSV):
        with open(ENQUIRIES_CSV, 'w', newline='') as f:
            writer = csv.writer(f)
            writer.writerow(['username', 'query', 'response', 'timestamp'])
    
    if not os.path.exists(ROUTES_CSV):
        with open(ROUTES_CSV, 'w', newline='') as f:
            writer = csv.writer(f)
            writer.writerow(['route_id', 'source', 'destination', 'distance_km', 'bus_available', 
                           'train_available', 'taxi_available', 'car_available'])
    
    if not os.path.exists(VEHICLES_CSV):
        with open(VEHICLES_CSV, 'w', newline='') as f:
            writer = csv.writer(f)
            writer.writerow(['vehicle_id', 'owner_id', 'vehicle_type', 'route_id', 'capacity', 'fare_per_km'])
    
    if not os.path.exists(BOOKINGS_CSV):
        with open(BOOKINGS_CSV, 'w', newline='') as f:
            writer = csv.writer(f)
            writer.writerow(['booking_id', 'user', 'vehicle_id', 'route_id', 'booking_date', 'status'])

init_csv_files()

# Text-to-speech engine
def speak(text):
    try:
        engine = pyttsx3.init()
        engine.say(text)
        engine.runAndWait()
    except:
        pass

def speak_async(text):
    thread = threading.Thread(target=speak, args=(text,))
    thread.daemon = True
    thread.start()

# Enhanced AI Logic - Route and Vehicle Search
def search_routes(source, destination):
    """Search for routes between source and destination"""
    routes = []
    try:
        with open(ROUTES_CSV, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                # Flexible matching: exact match or contains (handles voice variations)
                rs = row.get('source', '').strip().lower()
                rd = row.get('destination', '').strip().lower()
                s = source.strip().lower()
                d = destination.strip().lower()

                if not s or not d:
                    continue

                if rs == s and rd == d:
                    routes.append(row)
                else:
                    # allow cases like user said 'delhi to dehradun' where extra words may exist
                    if s in rs or rs in s:
                        if d in rd or rd in d:
                            routes.append(row)
    except:
        pass
    return routes


@app.route('/add-vehicle', methods=['POST'])
def add_vehicle():
    """Owner endpoint: add a new vehicle tied to an owner and route"""
    data = request.json or {}
    owner_id = data.get('owner_id')
    vehicle_type = data.get('vehicle_type', 'Car')
    route_id = data.get('route_id')
    capacity = data.get('capacity', 4)
    fare_per_km = data.get('fare_per_km', 5.0)
    base_fare = data.get('base_fare', 50)
    registration_number = data.get('registration_number', '')
    name = data.get('name', f"{vehicle_type} by {owner_id}")

    if not owner_id or not route_id:
        return jsonify({'success': False, 'message': 'owner_id and route_id required'})

    # generate new vehicle id
    try:
        lines = open(VEHICLES_CSV, 'r', encoding='utf-8').read().splitlines()
        new_index = len(lines)
    except:
        new_index = 0

    vehicle_id = f"V{new_index + 1:03d}"

    # append to vehicles csv
    try:
        with open(VEHICLES_CSV, 'a', newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow([vehicle_id, owner_id, vehicle_type, route_id, capacity, fare_per_km, base_fare, registration_number, name])
    except Exception as e:
        return jsonify({'success': False, 'message': f'Failed to save vehicle: {e}'})

    # update owner's vehicle_count if present
    try:
        # read all owners
        updated_rows = []
        with open(OWNERS_CSV, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            fieldnames = reader.fieldnames
            for row in reader:
                if row.get('owner_id') == owner_id:
                    # increment if numeric
                    try:
                        vc = int(row.get('vehicle_count', 0))
                    except:
                        vc = 0
                    row['vehicle_count'] = str(vc + 1)
                updated_rows.append(row)

        # write back owners file (preserve headers)
        if fieldnames:
            with open(OWNERS_CSV, 'w', newline='', encoding='utf-8') as f:
                writer = csv.DictWriter(f, fieldnames=fieldnames)
                writer.writeheader()
                for r in updated_rows:
                    writer.writerow(r)
    except:
        # non-fatal: continue
        pass

    return jsonify({'success': True, 'message': 'Vehicle added', 'vehicle_id': vehicle_id})

def get_available_vehicles(route_id):
    """Get all available vehicles for a route"""
    vehicles = []
    try:
        with open(VEHICLES_CSV, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                if row['route_id'] == route_id:
                    vehicles.append(row)
    except:
        pass
    return vehicles

def calculate_fare(vehicle, distance_km):
    """Calculate fare based on vehicle type and distance"""
    try:
        fare_per_km = float(vehicle.get('fare_per_km', 2.0))
        base_fare = float(vehicle.get('base_fare', 50))
        total_fare = (distance_km * fare_per_km) + base_fare
        return round(total_fare, 2)
    except:
        return 100

def get_time_saved(route):
    """AI Feature: Suggest shortest time route"""
    try:
        duration = float(route.get('estimated_duration_hours', 0))
        return duration
    except:
        return 999

def calculate_arrival_time(start_time, duration_hours):
    """Calculate arrival time given departure time and duration"""
    try:
        time_obj = datetime.strptime(start_time, '%H:%M')
        duration = timedelta(hours=float(duration_hours))
        arrival = time_obj + duration
        return arrival.strftime('%H:%M')
    except:
        return "N/A"

def find_optimal_route(source, destination):
    """AI Feature: Find optimal/shortest route"""
    routes = search_routes(source, destination)
    if not routes:
        return None
    
    # Find route with minimum duration
    min_route = min(routes, key=lambda x: float(x.get('estimated_duration_hours', 999)))
    return min_route

# ============= USER ENDPOINTS =============

@app.route('/')
def serve_index():
    return send_from_directory('../frontend', 'index.html')

@app.route('/register-user', methods=['POST'])
def register_user():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    email = data.get('email', '')
    phone = data.get('phone', '')
    
    with open(USERS_CSV, 'r') as f:
        reader = csv.reader(f)
        next(reader)
        for row in reader:
            if row and row[0] == username:
                return jsonify({'success': False, 'message': 'Username already exists!'})
    
    with open(USERS_CSV, 'a', newline='') as f:
        writer = csv.writer(f)
        writer.writerow([username, password, email, phone, datetime.now().strftime('%Y-%m-%d')])
    
    return jsonify({'success': True, 'message': 'User registration successful!'})

@app.route('/login-user', methods=['POST'])
def login_user():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    with open(USERS_CSV, 'r') as f:
        reader = csv.reader(f)
        next(reader)
        for row in reader:
            if row and row[0] == username and row[1] == password:
                return jsonify({'success': True, 'message': 'Login successful!', 'username': username})
    
    return jsonify({'success': False, 'message': 'Invalid credentials!'})

# ============= OWNER ENDPOINTS =============

@app.route('/register-owner', methods=['POST'])
def register_owner():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    email = data.get('email', '')
    phone = data.get('phone', '')
    company_name = data.get('company_name', '')
    
    with open(OWNERS_CSV, 'r') as f:
        reader = csv.reader(f)
        next(reader)
        for row in reader:
            if row and row[1] == username:
                return jsonify({'success': False, 'message': 'Owner username already exists!'})
    
    owner_id = f"O{len(open(OWNERS_CSV).readlines())}"
    
    with open(OWNERS_CSV, 'a', newline='') as f:
        writer = csv.writer(f)
        writer.writerow([owner_id, username, password, email, phone, company_name])
    
    return jsonify({'success': True, 'message': 'Owner registration successful!', 'owner_id': owner_id})

@app.route('/login-owner', methods=['POST'])
def login_owner():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    with open(OWNERS_CSV, 'r') as f:
        reader = csv.reader(f)
        next(reader)
        for row in reader:
            if row and len(row) > 1 and row[1] == username and row[2] == password:
                return jsonify({'success': True, 'message': 'Owner login successful!', 'owner_id': row[0], 'username': username})
    
    return jsonify({'success': False, 'message': 'Invalid owner credentials!'})

# ============= ROUTE & VEHICLE SEARCH =============

@app.route('/search-route', methods=['POST'])
def search_route_endpoint():
    """Search route by source and destination - MAIN VOICE SEARCH FEATURE"""
    data = request.json
    source = data.get('source', '').strip()
    destination = data.get('destination', '').strip()
    
    if not source or not destination:
        return jsonify({'success': False, 'message': 'Source and destination required!'})
    
    routes = search_routes(source, destination)
    
    if not routes:
        message = f"Sorry, no vehicle is available from {source} to {destination}. Please try another route."
        speak_async(message)
        return jsonify({
            'success': False, 
            'message': message,
            'vehicles': []
        })
    
    # Get vehicles for these routes
    all_vehicles = []
    for route in routes:
        route_id = route.get('route_id')
        vehicles = get_available_vehicles(route_id)
        
        for vehicle in vehicles:
            distance = float(route.get('distance_km', 0))
            fare = calculate_fare(vehicle, distance)
            vehicle['fare'] = fare
            vehicle['source'] = route.get('source')
            vehicle['destination'] = route.get('destination')
            vehicle['distance'] = distance
            vehicle['duration'] = route.get('estimated_duration_hours')
            vehicle['route_id'] = route_id
            vehicle['morning_time'] = route.get(f"morning_{vehicle.get('vehicle_type', 'bus').lower()}_time", 'N/A')
            vehicle['evening_time'] = route.get(f"evening_{vehicle.get('vehicle_type', 'bus').lower()}_time", 'N/A')
            all_vehicles.append(vehicle)
    
    if all_vehicles:
        success_message = f"Found {len(all_vehicles)} vehicles from {source} to {destination}!"
        speak_async(success_message)
    
    return jsonify({
        'success': True,
        'message': f"Found {len(all_vehicles)} available vehicles!",
        'vehicles': all_vehicles
    })

@app.route('/ai-recommendations', methods=['POST'])
def ai_recommendations():
    """AI Feature: Get optimal route and time-saving suggestions"""
    data = request.json
    source = data.get('source', '').strip()
    destination = data.get('destination', '').strip()
    
    optimal_route = find_optimal_route(source, destination)
    
    if not optimal_route:
        return jsonify({'success': False, 'message': 'No routes found!'})
    
    recommendation = {
        'optimal_route': optimal_route,
        'duration_hours': float(optimal_route.get('estimated_duration_hours', 0)),
        'distance_km': float(optimal_route.get('distance_km', 0)),
        'recommendation': f"The shortest route from {source} to {destination} takes approximately {optimal_route.get('estimated_duration_hours')} hours covering {optimal_route.get('distance_km')} kilometers."
    }
    
    speak_async(recommendation['recommendation'])
    return jsonify({'success': True, 'data': recommendation})

@app.route('/calculate-arrival', methods=['POST'])
def calculate_arrival():
    """AI Feature: Calculate arrival time"""
    data = request.json
    departure_time = data.get('departure_time', '06:00')
    duration_hours = data.get('duration_hours', 4)
    source = data.get('source', '')
    destination = data.get('destination', '')
    
    arrival_time = calculate_arrival_time(departure_time, duration_hours)
    message = f"If you depart from {source} at {departure_time}, you will arrive at {destination} at {arrival_time}"
    
    speak_async(message)
    
    return jsonify({
        'success': True,
        'departure_time': departure_time,
        'arrival_time': arrival_time,
        'duration_hours': duration_hours,
        'message': message
    })

# ============= BOOKING ENDPOINTS =============

@app.route('/book-vehicle', methods=['POST'])
def book_vehicle():
    data = request.json
    username = data.get('username')
    vehicle_id = data.get('vehicle_id')
    route_id = data.get('route_id')
    
    booking_id = f"BK{len(open(BOOKINGS_CSV).readlines())}"
    
    with open(BOOKINGS_CSV, 'a', newline='') as f:
        writer = csv.writer(f)
        writer.writerow([booking_id, username, vehicle_id, route_id, datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'confirmed'])
    
    message = f"Your booking {booking_id} has been confirmed!"
    speak_async(message)
    
    return jsonify({'success': True, 'message': message, 'booking_id': booking_id})

# ============= HISTORY & QUERY ENDPOINTS =============

@app.route('/enquire', methods=['POST'])
def enquire():
    data = request.json
    username = data.get('username')
    query = data.get('query')
    
    # Save query
    with open(ENQUIRIES_CSV, 'a', newline='') as f:
        writer = csv.writer(f)
        writer.writerow([username, query, f"Processed: {query}", datetime.now().strftime('%Y-%m-%d %H:%M:%S')])
    
    return jsonify({'success': True, 'message': 'Query recorded'})

@app.route('/history/<username>', methods=['GET'])
def get_history(username):
    history = []
    with open(ENQUIRIES_CSV, 'r', encoding='utf-8') as f:
        reader = csv.reader(f)
        next(reader)
        for row in reader:
            if row and row[0] == username:
                history.append({
                    'query': row[1],
                    'response': row[2],
                    'timestamp': row[3]
                })
    
    return jsonify({'history': history})

@app.route('/bookings/<username>', methods=['GET'])
def get_bookings(username):
    bookings = []
    try:
        with open(BOOKINGS_CSV, 'r', encoding='utf-8') as f:
            reader = csv.reader(f)
            next(reader)
            for row in reader:
                if row and row[1] == username:
                    bookings.append({
                        'booking_id': row[0],
                        'vehicle_id': row[2],
                        'route_id': row[3],
                        'booking_date': row[4],
                        'status': row[5]
                    })
    except:
        pass
    
    return jsonify({'bookings': bookings})

# ============= ADMIN/DASHBOARD ENDPOINTS =============

@app.route('/get-all-routes', methods=['GET'])
def get_all_routes():
    """Get all available routes"""
    routes = []
    try:
        with open(ROUTES_CSV, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                routes.append(row)
    except:
        pass
    
    return jsonify({'routes': routes, 'total': len(routes)})

@app.route('/get-all-vehicles', methods=['GET'])
def get_all_vehicles():
    """Get all vehicles"""
    vehicles = []
    try:
        with open(VEHICLES_CSV, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                vehicles.append(row)
    except:
        pass
    
    return jsonify({'vehicles': vehicles, 'total': len(vehicles)})

@app.route('/owner-dashboard/<owner_id>', methods=['GET'])
def owner_dashboard(owner_id):
    """Get owner's vehicle statistics"""
    owner_vehicles = []
    try:
        with open(VEHICLES_CSV, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                if row.get('owner_id') == owner_id:
                    owner_vehicles.append(row)
    except:
        pass
    
    # Get owner info
    owner_info = {}
    try:
        with open(OWNERS_CSV, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                if row.get('owner_id') == owner_id:
                    owner_info = row
                    break
    except:
        pass
    
    return jsonify({
        'owner_info': owner_info,
        'vehicles': owner_vehicles,
        'vehicle_count': len(owner_vehicles)
    })

# ============= HEALTH CHECK =============

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'message': 'Voice Transport System is running!'})

# ============= NEW FEATURES =============

@app.route('/cancel-booking', methods=['POST'])
def cancel_booking():
    data = request.json
    booking_id = data.get('booking_id')
    username = data.get('username')
    
    updated_rows = []
    found = False
    
    try:
        with open(BOOKINGS_CSV, 'r', encoding='utf-8') as f:
            reader = csv.reader(f)
            header = next(reader)
            updated_rows.append(header)
            
            for row in reader:
                if row and row[0] == booking_id and row[1] == username:
                    row[5] = 'cancelled'
                    found = True
                updated_rows.append(row)
                
        if found:
            with open(BOOKINGS_CSV, 'w', newline='', encoding='utf-8') as f:
                writer = csv.writer(f)
                writer.writerows(updated_rows)
            return jsonify({'success': True, 'message': 'Booking cancelled successfully'})
        else:
            return jsonify({'success': False, 'message': 'Booking not found or unauthorized'})
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

@app.route('/admin-login', methods=['POST'])
def admin_login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    # Hardcoded admin credentials based on the plan
    if username == 'admin' and password == 'admin123':
        return jsonify({'success': True, 'message': 'Admin login successful!'})
    return jsonify({'success': False, 'message': 'Invalid admin credentials!'})

@app.route('/admin/all-users', methods=['GET'])
def get_all_users():
    users = []
    owners = []
    try:
        with open(USERS_CSV, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                users.append(row)
                
        with open(OWNERS_CSV, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                owners.append(row)
    except:
        pass
    return jsonify({'success': True, 'users': users, 'owners': owners})

@app.route('/admin/all-bookings', methods=['GET'])
def get_all_bookings():
    bookings = []
    try:
        with open(BOOKINGS_CSV, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                bookings.append(row)
    except:
        pass
    
    # Sort bookings descending by booking_id
    bookings.sort(key=lambda x: x.get('booking_id', ''), reverse=True)
    return jsonify({'success': True, 'bookings': bookings})

@app.route('/admin/add-route', methods=['POST'])
def admin_add_route():
    data = request.json
    source = data.get('source')
    destination = data.get('destination')
    distance_km = data.get('distance_km')
    
    if not source or not destination:
        return jsonify({'success': False, 'message': 'Source and destination required'})
        
    try:
        lines = open(ROUTES_CSV, 'r', encoding='utf-8').read().splitlines()
        new_index = len(lines)
    except:
        new_index = 0
        
    route_id = f"R{new_index + 1:03d}"
    
    try:
        with open(ROUTES_CSV, 'a', newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow([route_id, source, destination, distance_km, 'no', 'no', 'no', 'no'])
        return jsonify({'success': True, 'message': 'Route added successfully', 'route_id': route_id})
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
