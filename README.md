# Scheduling_App
Design and implement the API for a minimal scheduling application. 

# How to run
npm i > npm run build > npm start

# ---------------------------------------------------------------------------------

# Test 1: Create User
# Create Abhishek
curl -X POST http://localhost:3000/api/persons \ -H "Content-Type: application/json" \ -d '{"name":"Abhishek Shringi", "email":"abhishek@example.com"}'

# Create Sonam
curl -X POST http://localhost:3000/api/persons -H "Content-Type: application/json" -d '{"name":"Sonam Vyas", "email":"sonam@example.com"}'

# Create Shriya
curl -X POST http://localhost:3000/api/persons -H "Content-Type: application/json" -d '{"name":"Shriya Shringi", "email":"shriya@example.com"}'

# ---------------------------------------------------------------------------------

# Test 2: Create meetings (using only start time)

# Schedule a valid meeting for Abhishek and Sonam
curl -X POST http://localhost:3000/api/meetings -H "Content-Type: application/json" -d '{"title":"Project Brainstorm", "startTime":"2025-09-05T14:00:00.000Z", "attendeeEmails":["abhishek@example.com", "sonam@example.com"]}'

# Schedule another valid meeting for Abhishek and Shriya
curl -X POST http://localhost:3000/api/meetings \
-H "Content-Type: application/json" \
-d '{"title":"Code Review", "startTime":"2025-09-05T16:00:00.000Z", "attendeeEmails":["abhishek@example.com", "shriya@example.com"]}'


# Attempt to schedule a meeting in the past
curl -X POST http://localhost:3000/api/meetings \
-H "Content-Type: application/json" \
-d '{"title":"Past Meeting", "startTime":"2024-09-05T10:00:00.000Z", "attendeeEmails":["abhishek@example.com"]}'

# Attempt to schedule a meeting with an invalid start time (not on the hour)
curl -X POST http://localhost:3000/api/meetings \
-H "Content-Type: application/json" \
-d '{"title":"Invalid Time", "startTime":"2025-09-05T15:30:00.000Z", "attendeeEmails":["sonam@example.com"]}'


# Attempt to schedule a conflicting meeting
curl -X POST http://localhost:3000/api/meetings \
-H "Content-Type: application/json" \
-d '{"title":"Conflicting Meeting", "startTime":"2025-09-05T14:00:00.000Z", "attendeeEmails":["abhishek@example.com", "shriya@example.com"]}'

# ---------------------------------------------------------------------------------

# Test 3: Get person's schedule
# Get Abhishek's schedule
curl http://localhost:3000/api/persons/abhishek@example.com/schedule

# Get Sonam's schedule
curl http://localhost:3000/api/persons/sonam@example.com/schedule

# ---------------------------------------------------------------------------------

# Test 4: Suggest available timeslots
# Suggest slots for Abhishek and Sonam
curl -X POST http://localhost:3000/api/meetings/suggest-slots \
-H "Content-Type: application/json" \
-d '{"attendeeEmails":["abhishek@example.com", "sonam@example.com"], "searchStartDate":"2025-09-05T13:00:00.000Z", "numberOfSuggestions":3}'


# Suggest slots for all three persons
curl -X POST http://localhost:3000/api/meetings/suggest-slots \
-H "Content-Type: application/json" \
-d '{"attendeeEmails":["abhishek@example.com", "sonam@example.com", "shriya@example.com"], "searchStartDate":"2025-09-05T13:00:00.000Z", "numberOfSuggestions":3}'




