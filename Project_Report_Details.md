# Voice-Transport System - Comprehensive Project Report Details

This document contains every extensive detail of the "Voice-Transport" project to serve as the foundation for creating your 70-page project report. It covers the architecture, features, technologies, source code breakdown, and database schemas.

## 1. Project Overview & Objectives
**Project Name:** Voice-Based Transport Enquiry and Smart Booking System
**Version:** 2.0

**Objective:**
The primary goal of this project is to create an accessible, advanced voice-activated transport booking platform. It caters to three main entities: Users, Vehicle Owners, and System Administrators. The application allows users to ask for transport queries using their voice via Web Speech API, identifies routes from their speech, and provides AI-powered route optimization, fare estimation, and booking management for multiple modes of transport (Bus, Train, Taxi, Car).

## 2. Technology Stack
The project is built on a hybrid tech stack leveraging web technologies, backend Python processing, and low-level C programming for data structure management.

**Frontend:**
- **HTML5:** Structures the user interfaces for User, Owner, and Admin dashboards.
- **CSS3 (Vanilla):** Implements modern, responsive design (glassmorphism, dark/light themes, animations, grid layouts).
- **JavaScript (ES6):** Manages frontend application logic, API calls (fetch API), and most importantly, integrates the **Web Speech API** for voice-to-text recognition.

**Backend:**
- **Python 3.8+:** Core backend processing logic.
- **Flask Framework:** Handles HTTP requests, serves the frontend, and exposes RESTful API endpoints.
- **Flask-CORS:** Manages Cross-Origin Resource Sharing.
- **pyttsx3:** Text-to-Speech (TTS) engine running locally to give automated voice feedback to users.
- **Data Storage:** Flat CSV files acting as tables (`users.csv`, `owners.csv`, `routes.csv`, `vehicles.csv`, `bookings.csv`, `enquiries.csv`).

**Data Structures / Low-Level Backend (C Language):**
- **C Programming:** Implements custom Linked Lists to load, search, sort, and save data records independently of the Python backend. This demonstrates knowledge of basic Data Structures and Algorithms (DSA) principles.

## 3. System Architecture & Modules

### 3.1 Dual-Auth System (User, Owner, Admin)
- **Users:** Can register, login, execute voice searches, book vehicles, compute arrival times, calculate shortest routes, view booking history, and cancel tickets.
- **Owners:** Can register their transport company, view their vehicle fleet, and add new vehicles (Buses, Trains, Taxis, Cars) to specific pre-defined routes. The dashboard displays their aggregate fleet info.
- **Admins:** Hidden login mechanism (`admin` / `admin123`). Admins have an eagle-eye view of all system users, owners, and global bookings. Admins can also add new root-level Routes to the system.

### 3.2 Voice Search Module
Using the browser's native `SpeechRecognition` API, the user verbally commands the system (e.g., "From Delhi to Dehradun"). The system attempts to parse linguistic connectors (`to`, `from`, `-`) to extract the `source` and `destination`. It provides fallback interactions (re-prompting the user) if one of the fields is missing.

### 3.3 AI & Analytics Module
- **Route Optimization (`find_optimal_route`):** Scans all available routes between source and destination and calculates the route taking the minimum estimated duration.
- **Arrival Time Calculator (`calculate_arrival_time`):** Takes a user's proposed departure time and computes the exact arrival time based on the route's duration.
- **Auditory Feedback (`speak_async`):** Asynchronously speaks responses back to the user like "Booking confirmed" or "Found 5 available vehicles" using an offline local Python thread.

---

## 4. Database Schema (CSV Structure)

The database utilizes comma-separated values for persistence. The auto-creation logic resides in `init_csv_files()` in `app.py`.

### 4.1 Users Table (`users.csv`)
| Column Field | Data Type | Description |
|---|---|---|
| username | String | Primary Key, unique identifier for user |
| password | String | User password |
| email | String | User email address |
| phone | String | User contact number |
| registration_date | Date | YYYY-MM-DD |

### 4.2 Owners Table (`owners.csv`)
| Column Field | Data Type | Description |
|---|---|---|
| owner_id | String | Primary foreign key (e.g., O001) |
| username | String | Owner Username |
| password | String | Owner Password |
| email | String | Owner Email |
| phone | String | Owner Phone Number |
| company_name | String | Fleet Corporation Name |
| vehicle_count | Integer | Total registered vehicles |
| registration_date | Date | YYYY-MM-DD |

### 4.3 Routes Table (`routes.csv`)
Stores the main edges of the transport graph. Preloaded with more than 50 key Indian routes.
| Column Field | Description |
|---|---|
| route_id | Unique identifier for edge (e.g., R001) |
| source | Starting city (e.g., Delhi) |
| destination | Ending city (e.g., Dehradun) |
| distance_km | Distance between cities |
| estimated_duration_hours | Total expected travel time |
| *availability/timings* | Fields tracking available configurations for bus, train, taxi, and car. |

### 4.4 Vehicles Table (`vehicles.csv`)
| Column Field | Description |
|---|---|
| vehicle_id | Unique ID (V001) |
| owner_id | Foreign Key connecting to Owners Table |
| vehicle_type | Bus, Train, Taxi, or Car |
| route_id | Foreign Key connecting to Routes Table |
| capacity | Number of passengers |
| fare_per_km | Multiplier for ticket price |
| base_fare | Static joining cost |
| registration_number | Official Vehicle Reg Number (e.g., DL-01-AB-0001) |

### 4.5 Bookings Table (`bookings.csv`)
| Column Field | Description |
|---|---|
| booking_id | Unique string ID (BK1) |
| user | Username of person booking |
| vehicle_id | Booked vehicle ID |
| route_id | Route ID being travelled |
| booking_date | Timestamp of creation |
| status | `confirmed` or `cancelled` |

---

## 5. C Code Integration (DSA Concept)

To showcase knowledge of Data Structures and system software, the project includes C language implementations of the data models.

- **`structures.h` & `structures.c`:** Implement a classic generic **Linked List** node to store dynamically allocated user, route, and vehicle objects. Covers insertion, exhaustive search (`searchList`), and displaying the list. File parsing from binary `.dat` structures is configured, acting as a parallel storage prototype for high-performance memory traversal.
- **`main.c`:** Simulates a CLI version of the transport backend. It executes functionalities like `makeEnquiry()`, `registerUser()`, and uses simple time tracking to mimic the Python backend, acting as a sandbox for algorithmic logic.

---

## 6. Frontend Breakdown

**`index.html`:** The single-page application (SPA) shell. It orchestrates UI panels depending on user roles (`auth-section`, `app-section`, `owner-section`, `admin-section`). It utilizes semantic HTML5.

**`styles.css`:** Features floating animations (`@keyframes floating`), modern slide-up box transitions (`@keyframes slideUp`), and responsive flexbox/grid containers. Components leverage gradient backgrounds, soft shadows, and border-radiuses to simulate glassmorphism UI elements heavily utilized in commercial modern apps.

**`script.js`:** 
- **Voice Logic:** Implements `window.SpeechRecognition`. Parses natural sentences logic relying on `.split(' to ')` or matching `/from\s+(.+)\s+to\s+(.+)/` via RegExp.  
- **REST Integrations:** Handles async `fetch()` calls to Python endpoints for `search-route`, `book-vehicle`, `login`, and analytics endpoints. Handles dynamic DOM painting using map/join algorithms.

---

## 7. Python Backend Breakdown (`app.py`)

At around 600 lines long, `app.py` exposes REST APIs configured with `CORS(app)`.
- **Text-to-Speech:** Uses a thread background worker `speak_async(text)` protecting the main thread from blocking when Pyttsx3 dictates automated voices.
- **Search Logic (`search_routes`):** Case-insensitive loose matching logic. If `s in rs` or `rs in s`, the AI assumes phonetic deviations from standard speech APIs (e.g. matching "delhi to dehra dun" as "Delhi to Dehradun").
- **Dynamic Fares:** `calculate_fare(vehicle, distance_km)` logic dynamically structures travel costs. Base_fare + (distance * fare_per_km). Fares vary dramatically per vehicle mode type.
- **Admin Views:** Specific GET endpoints (`/admin/all-users`, `/admin/all-bookings`) return serialized CSV content to monitor global system integrity.

## 8. Summary of Features for Your Report Documentation Index

When creating your 70-page manual, you should map your chapters out as follows:
1. **Chapter 1: Intro:** Market analysis of digital transportation platforms + Problem Statement.
2. **Chapter 2: Lit Review:** Discussion of Audio/Voice-based AI interfaces vs. Text-forms. Comparison of Python Flask vs frameworks like Node.JS.
3. **Chapter 3: System Design:** UML Diagrams (Use Case for 3 actors), Entity-Relationship Diagrams (re-create using the CSV tables above).
4. **Chapter 4: Backend Implementation:** Detail the Python REST API endpoints architecture, offline threading for TTS, and AI routing calculation.
5. **Chapter 5: Frontend Design:** Detail the UI/UX choices, Single Page Application rendering techniques, and JavaScript Voice recognition.
6. **Chapter 6: Data Structures in C (Optional/DSA Segment):** Emphasize the Linked List logic and manual memory management in C as a parallel low-level implementation.
7. **Chapter 7: Testing:** Outline cases (E.g., What happens when user searches for unavailable route? System voice says "Sorry, no vehicle available" to inform user seamlessly).
8. **Chapter 8: Conclusion & Future Upgrades:** (e.g., incorporating Payment Gateways, mobile apps via React Native, or replacing CSV with PostgreSQL for real ACID database compliance).

---
*Generated for Voice-Transport Project PBL.*
