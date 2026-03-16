# Agriculture Platform

This project contains:

- A Flask backend for crop recommendation, plant disease detection, and a simple weather route
- A React + Vite frontend for interacting with the prediction APIs

## Project Structure

- `Backend/` Flask application and ML models
- `Frontend/` React client

## Run the Backend

1. Create and activate a Python virtual environment.
2. Install dependencies:

```powershell
pip install -r Backend/requirements.txt
```

3. Start the server:

```powershell
python Backend/app.py
```

The backend runs on `http://127.0.0.1:5000`.

## Run the Frontend

1. Install dependencies:

```powershell
cd Frontend
npm install
```

2. Start the Vite dev server:

```powershell
npm run dev
```

The frontend usually runs on `http://127.0.0.1:5173`.
