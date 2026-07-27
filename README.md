# Voice-Based Transport Enquiry System

A professional web-based application for transport inquiries using voice input and AI. Users can log in, register, ask voice-based queries about buses, trains, and flights, and get AI-powered responses.

## Features

✅ **User Authentication**: Login & Register system  
✅ **Voice Input**: Web Speech API for voice-to-text conversion  
✅ **AI Responses**: Keyword-based AI for transport queries  
✅ **Data Storage**: CSV files for users and enquiries  
✅ **Query History**: Track all user queries with timestamps  
✅ **Dark Theme UI**: Professional black-themed interface  
✅ **Responsive Design**: Works on desktop and mobile devices

## Folder Structure

```
voice-transport-enquiry/
├── frontend/
│   ├── index.html      # Main HTML page
│   ├── styles.css      # Black-themed styles
│   └── script.js       # Frontend logic & voice API
├── backend/
│   ├── app.py          # Flask server
│   ├── requirements.txt # Python dependencies
│   └── data/
│       ├── users.csv   # User accounts
│       └── enquiries.csv # Query logs
├── run.bat             # Run script for Windows
└── README.md           # This file
```

## Installation & Setup

### Prerequisites
- Python 3.8 or higher
- Chrome, Edge, or Firefox browser (supports Web Speech API)

### Step 1: Install Python Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Step 2: Run the Application

**On Windows:**
```bash
run.bat
```

**Or manually:**
```bash
cd backend
python app.py
```

### Step 3: Open in Browser

Open your browser and go to:
```
http://127.0.0.1:5000/
```

## How to Use

1. **Register**: Enter username and password, click "Register"
2. **Login**: Use your credentials to log in
3. **Voice Query**: Click the "🎤 Click to Speak" button and ask your question
4. **Get Response**: AI will provide a response based on your query
5. **View History**: Check previous queries in the history section

## Sample Queries

- "What buses are available?"
- "Show me train timings"
- "Flight prices to Mumbai"
- "How much does it cost?"
- "Can I book a ticket?"

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (Web Speech API)
- **Backend**: Python, Flask
- **Data Storage**: CSV files
- **AI**: Keyword-based matching (can be upgraded to NLTK/NLP)

## File Descriptions

### `backend/app.py`
- Flask server handling all routes
- User registration and login
- AI response generation
- CSV file management

### `frontend/index.html`
- Authentication forms
- Voice input UI
- Response display
- Query history

### `frontend/styles.css`
- Dark theme styling
- Responsive layout
- Modern animations

### `frontend/script.js`
- Web Speech API integration
- Frontend form handling
- API communication

## Data Storage

### users.csv
| username | password |
|----------|----------|
| john     | pass123  |
| alice    | secure456 |

### enquiries.csv
| username | query | response | timestamp |
|----------|-------|----------|-----------|
| john | bus timings | Buses run... | 2024-01-15 14:30:00 |

## Troubleshooting

**Port 5000 already in use?**
- Change the port in `app.py`: `app.run(debug=True, port=5001)`

**Voice input not working?**
- Use Chrome, Edge, or Firefox
- Check browser microphone permissions
- Ensure HTTPS or localhost connection

**CSV files not created?**
- Run the app once, it auto-creates files in `backend/data/`

## Future Enhancements

- Integrate OpenAI API for advanced AI
- Add database (SQLite/PostgreSQL)
- Implement password hashing
- Add email notifications
- Deploy on cloud (Heroku/AWS)

## License

Free to use and modify for educational purposes.

## Support

For issues or questions, check the Flask and Web Speech API documentation.
