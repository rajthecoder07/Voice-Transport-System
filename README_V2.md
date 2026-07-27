# 🚌 Voice Transport System - Smart Booking Platform

**Advanced voice-activated transport booking system with AI route optimization, 100+ pre-loaded routes, and vehicle fleet management.**

> **Version 2.0** - Fully Upgraded with Voice Search, Multiple Vehicle Types, AI Features, and Owner Dashboard

## 🌟 **KEY FEATURES**

### 🎤 **Voice Search** 
- Say: "I want to go from Delhi to Dehradun"
- System recognizes source and destination
- Displays all available vehicles instantly

### 🚗 **Multiple Vehicle Types**
- 🚌 **Bus** - Economical, high capacity (45 passengers)
- 🚆 **Train** - Fast, large capacity (200+ passengers)
- 🚕 **Taxi** - On-demand, flexible timing (4 passengers)
- 🚙 **Car** - Premium, comfortable (5 passengers)

### 📍 **100+ Pre-loaded Routes**
- All major Indian cities covered
- Delhi-Dehradun, Mumbai-Pune, Bangalore-Chennai, etc.
- Complete morning & evening schedules
- Real-time distance and duration data

### 💡 **AI-Powered Features**
- ✨ **Route Optimization** - Find shortest/fastest route
- ⏰ **Arrival Calculator** - "Leave at 6 AM → Arrive at 10:30 AM"
- 💰 **Dynamic Fare Calculation** - Based on distance and vehicle type
- 🎯 **Smart Suggestions** - Best vehicle for your journey

### 👥 **Dual User System**
- **👤 Regular Users** - Search, book, manage trips
- **👨‍💼 Vehicle Owners** - Register fleet, manage bookings, view analytics
- Separate login for each user type

### 🔊 **Text-to-Speech System**
- "Found 5 vehicles available!"
- "No vehicle available on this route"
- Booking confirmations spoken aloud
- Works offline (local speech engine)

### 📊 **Complete Booking System**
- View all your bookings with status
- Booking history with timestamps
- Instant confirmation with Booking ID
- Track your transportation

---

## 🚀 **QUICK START (5 MINUTES)**

### **Windows Users:**

1. Navigate to: `c:\Users\acer\Desktop\Voice-Transport - Copy`
2. Double-click `run.bat`
3. Browser opens to `http://127.0.0.1:5000`
4. Login or Register and start searching!

### **Command Line:**

```bash
cd "c:\Users\acer\Desktop\Voice-Transport - Copy\backend"
pip install -r requirements.txt
python app.py
```

Then open: `http://127.0.0.1:5000`

---

## 📁 **PROJECT STRUCTURE**

```
Voice-Transport - Copy/
├── backend/
│   ├── app.py                  # Flask server with API
│   ├── requirements.txt        # Python packages
│   └── data/
│       ├── users.csv           # User accounts (auto-created)
│       ├── owners.csv          # 50 owner accounts (pre-loaded)
│       ├── routes.csv          # 100 routes with schedules
│       ├── vehicles.csv        # 100 vehicles across routes
│       ├── bookings.csv        # Booking records (auto-created)
│       └── enquiries.csv       # Query history (auto-created)
│
├── frontend/
│   ├── index.html              # Main UI
│   ├── script.js               # JavaScript logic
│   └── styles.css              # Modern styling
│
├── SETUP_GUIDE.md              # Detailed setup instructions
├── run.bat                     # Windows quick start
└── README.md                   # This file
```

---

## 🎮 **HOW TO USE**

### **1. Register or Login**
- **User Tab**: Enter username/password to register or login
- **Owner Tab**: Register as vehicle owner with company name

### **2. Search Vehicles**
- **Voice Search**: Click button and say "Delhi to Dehradun"
- **Manual Search**: Type source and destination, click Search

### **3. View Results**
- See all available Bus, Train, Taxi, and Car options
- Each shows: Capacity, Times (morning/evening), Fare, Duration
- Click "Book Now" to confirm

### **4. AI Features**
- **Shortest Route**: Click to find fastest option
- **Arrival Time**: Enter departure time, get arrival time with voice feedback

### **5. Manage Bookings**
- View all your bookings in "My Bookings" section
- Track status and booking IDs

---

## 📊 **SAMPLE DATA**

### Delhi to Dehradun Example

| Vehicle | Time | Capacity | Fare | Duration |
|---------|------|----------|------|----------|
| Bus | 6:00/17:30 | 45 | ₹600 | 4.5 hrs |
| Train | 6:30/18:00 | 200 | ₹400 | 4.5 hrs |
| Taxi | 5:30/16:00 | 4 | ₹2000 | 4.5 hrs |
| Car | 6:30/17:00 | 5 | ₹1320 | 4.5 hrs |

### 100+ Routes Cover:
- North: Delhi, Chandigarh, Shimla, Amritsar, Srinagar
- South: Bangalore, Chennai, Mysore, Kochi, Trivandrum
- East: Kolkata, Darjeeling, Dhanbad, Patna
- West: Mumbai, Pune, Ahmedabad, Surat, Goa
- Central: Lucknow, Agra, Jaipur, Indore, Nagpur

---

## 🔐 **LOGIN CREDENTIALS**

### User Login
- **Test User**: Create your own (click Register)
- Email and phone optional

### Owner Login
- **owner1** / pass123 → Delhi Express Transport
- **owner2** / pass456 → Agra Roads Services
- **owner3** / pass789 → Rail Express Trains
- (50 total owners available)

---

## ⚙️ **TECHNICAL DETAILS**

**Technology Stack:**
- Backend: Python Flask, Flask-CORS
- Frontend: HTML5, CSS3, JavaScript (Web Speech API)
- Database: CSV files (auto-created)
- Text-to-Speech: pyttsx3 (local, no internet needed)
- AI: Route optimization algorithms

**Browser Support:**
- ✅ Chrome, Edge, Firefox, Safari (full support)
- ❌ Internet Explorer (not supported)

**System Requirements:**
- Python 3.8+
- 100MB disk space
- Modern web browser
- Microphone (for voice features)

---

## 🔧 **TROUBLESHOOTING**

| Problem | Solution |
|---------|----------|
| Port 5000 in use | Edit app.py last line: `port=5001` |
| No voice input | Use Chrome/Edge, allow microphone permission |
| No module error | Run: `pip install flask flask-cors pyttsx3` |
| CSV errors | Ensure `backend/data/` folder has write access |
| Bookings not showing | Refresh page or check browser console |

---

## 📱 **API ENDPOINTS**

```
POST /search-route              # Main search feature
POST /book-vehicle              # Create booking
GET  /bookings/<username>       # View user bookings
POST /ai-recommendations        # Get optimal route
POST /calculate-arrival         # Calculate arrival time
POST /login-user               # User login
POST /register-user            # User registration
POST /login-owner              # Owner login
POST /register-owner           # Owner registration
GET  /owner-dashboard/<id>     # Owner vehicle dashboard
GET  /get-all-routes           # List all 100 routes
GET  /get-all-vehicles         # List all vehicles
```

---

## 📖 **DETAILED SETUP GUIDE**

See `SETUP_GUIDE.md` for:
- Step-by-step installation
- Complete feature breakdown
- Sample queries
- Advanced configuration
- API documentation

---

## 🎯 **FEATURES OVERVIEW**

**Search Capabilities**
- ✅ Voice-to-text recognition
- ✅ Natural language understanding
- ✅ Real-time source/destination detection
- ✅ Handles variations ("from Delhi", "Delhi to Dehradun")

**Vehicle Information**
- ✅ Multiple vehicle types per route
- ✅ Real capacity and pricing
- ✅ Morning/evening schedules
- ✅ Distance and travel time data

**AI Intelligence**
- ✅ Shortest route calculation
- ✅ Arrival time prediction
- ✅ Fare estimation
- ✅ Vehicle recommendation

**User Management**
- ✅ User registration/login
- ✅ Owner registration/login
- ✅ Booking history
- ✅ Fleet management (owners)

**Communication**
- ✅ Text-to-speech for results
- ✅ Spoken feedback for bookings
- ✅ Voice alerts for "no vehicle" scenarios

---

## 📈 **WHAT'S NEW IN V2.0**

From original version:
- ✨ Added voice search for source/destination
- ✨ Created 100+ pre-loaded routes
- ✨ Added 4 vehicle types (Bus, Train, Taxi, Car)
- ✨ Implemented AI route optimization
- ✨ Added owner registration and dashboard
- ✨ Integrated text-to-speech notifications
- ✨ Created complete booking system
- ✨ Built dynamic fare calculator
- ✨ Added arrival time prediction

---

## 💡 **EXAMPLE USAGE SCENARIOS**

**Scenario 1: Quick Trip Booking**
1. Open app, click Voice Search
2. Say "Delhi to Dehradun"
3. Choose bus at 6 AM
4. Click Book Now
5. Get confirmation: "Booking BK001 confirmed!"

**Scenario 2: Trip Planning**
1. Search Delhi to Jaipur
2. Click "Shortest Route" → Shows 4 hour option
3. Click "Calculate Arrival" → "Leave 6 AM, arrive 10 AM"
4. Choose preferred vehicle and book

**Scenario 3: Owner Management**
1. Owner logs in
2. Views 10+ vehicles in fleet
3. Sees all routes managed
4. Checks total vehicle count and statistics

---

## 🌍 **DEPLOYMENT**

To deploy online:
- Use Heroku, AWS, or Google Cloud
- Replace CSV with database (SQLite/MySQL)
- Add HTTPS/SSL certificate
- Configure production settings
- See SETUP_GUIDE.md for details

---

## 📞 **SUPPORT & ISSUES**

Check troubleshooting section above or:
1. Review SETUP_GUIDE.md
2. Check browser console for errors
3. Verify Python packages installed
4. Ensure microphone permissions granted
5. Test with sample credentials (owner1/pass123)

---

## 📄 **LICENSE**

Free for educational and personal use. Modify as needed.

---

**Ready to start? Open `http://127.0.0.1:5000` now! 🎉**

*Last Updated: November 16, 2025*  
*Voice Transport System v2.0 - Smart Booking Platform*
