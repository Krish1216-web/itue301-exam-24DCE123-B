# Library Book Management System (Set B)

An Advanced Web Development Frameworks (ITUE301) Practical Examination project.

## Tech Stack
- **Frontend:** React, React Router, Vite, CSS
- **Backend:** Express.js, Custom Middleware
- **Database:** MongoDB, Mongoose Schemas & Validations

---

## Folder Structure
```text
itue301-exam-24DCE123-B/
│
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable components (BookCard, Navigation)
│   │   ├── pages/            # Page Views (HomePage, BooksPage, BorrowPage)
│   │   └── ...
│   └── package.json
│
├── backend/
│   ├── models/               # Mongoose Schemas (Book, Member, Borrowing)
│   ├── middleware/           # Custom Request Logger & Error Handler
│   ├── server.js             # Express Server Entry Point
│   └── package.json
│
├── .env.example
├── .gitignore
└── README.md
```

---

## Getting Started

### 1. MongoDB Setup
Make sure you have a local MongoDB instance running (usually at `mongodb://localhost:27017`) or a MongoDB Atlas connection string.
- The schema will automatically seed initial Book and Member records if the database collections are empty upon startup.
- Testing validation is supported via specific endpoint routes.

---

### 2. Backend Setup
Navigate to the `backend` directory and install the dependencies:
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` folder (based on `.env.example` at the root):
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/library_db
```

Start the backend server (starts using `node server.js` or `npm start` as required):
```bash
npm start
```

*Note: The backend will log requests globally via custom middleware in the format: `[METHOD] [PATH] [TIMESTAMP]`.*

---

### 3. Frontend Setup
Navigate to the `frontend` directory and install dependencies:
```bash
cd ../frontend
npm install
```

Start the frontend development server:
```bash
npm run dev
```
Open `http://localhost:3000` in your web browser.

---

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/api/v1/books` | Returns all books (served from MongoDB if connected, else falls back to in-memory) |
| **GET** | `/api/v1/borrowings` | Returns all borrowing records with populated references |
| **POST** | `/api/v1/borrowings` | Creates a new borrowing record (supports both text and Mongoose references) |
| **GET** | `/api/v1/test/db-success` | Triggers a successful test database operation inserting mock members, books, and borrowings |
| **GET** | `/api/v1/test/db-fail-validation` | Triggers a schema validation failure to demonstrate Mongoose validation error response formatting |

---

## Required Environment Variables

Defined in `backend/.env`:
* `PORT`: Port number for backend Express application (Default: `5000`)
* `MONGO_URI`: MongoDB connection string (e.g. `mongodb://localhost:27017/library_db`)
