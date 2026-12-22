# Bike Hub (FAH Motors)

```
bike-hub/
├── backend/            Flask + SQLite API
│   ├── app.py
│   ├── seed.json       catalogue bikes loaded into the DB
│   └── requirements.txt
└── frontend/           React + Vite + Redux Toolkit
    ├── public/         logo, favicon, bike photos
    └── src/
        ├── store/      bikesSlice, userSlice, uiSlice, index (store + localStorage sync)
        ├── pages/      BuyPage, SellPage, CartPage, EmiPage, ValuePage
        ├── components/ Header, Footer, Hero, BikeCard, Details, ...
        ├── api.js      fetch wrapper for the backend (offline fallback)
        └── App.jsx, main.jsx
```

## Run (Node 18+, Python 3.9+)
Terminal 1 - backend (http://127.0.0.1:5001):
    cd backend
    pip install -r requirements.txt
    python app.py

Terminal 2 - frontend (http://localhost:5173):
    cd frontend
    npm install
    npm run dev

`npm run dev` proxies `/api` to the backend. If the backend is down, the site falls back to browser-only data.

## Single-server mode
    cd frontend && npm run build
    cd ../backend && python app.py      # serves the built site + API on :5001

## Hosting separately
Set `VITE_API_URL` (frontend, see `.env.example`) to the backend URL and `CORS_ORIGIN` (backend) to the frontend URL.

## Redux state
- `bikes`: server list, offline-added bikes, owner tokens; thunks `fetchBikes`, `addBike`, `removeBike`
- `user`: saved, cart, recently viewed (persisted to localStorage)
- `ui`: current page, filters, compare list, open bike, EMI bike

## API
GET /api/bikes, POST /api/bikes, DELETE /api/bikes/<id> (X-Owner-Token), POST /api/emi, POST /api/rides,
POST /api/loan-applications, GET /api/admin/rides|loans (X-Admin-Key, set ADMIN_KEY).
