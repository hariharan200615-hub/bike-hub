"""Bike Hub (FAH Motors) backend (Flask + SQLite).

Run:  pip install -r requirements.txt  then  python app.py   (http://127.0.0.1:5001)
Env:  PORT, RARE_DB (database file), ADMIN_KEY (enables /api/admin/* endpoints),
      CORS_ORIGIN (e.g. https://my-site.netlify.app, only needed if frontend is hosted separately)
"""
import hmac
import json
import os
import re
import secrets
import sqlite3
import time
from pathlib import Path

from flask import Flask, g, jsonify, request, send_from_directory

BASE = Path(__file__).parent
DB_PATH = os.environ.get("RARE_DB", str(BASE / "rare.db"))
ADMIN_KEY = os.environ.get("ADMIN_KEY", "")
DIST = BASE.parent / "frontend" / "dist"
PHONE = re.compile(r"^[6-9]\d{9}$")
TYPES = {"Commuter", "Cruiser", "Sports", "Scooter", "Electric"}

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 3 * 1024 * 1024  # reject huge uploads

BIKE_COLS = ["name", "brand", "type", "year", "km", "price", "city", "spot", "img",
             "color", "owner", "phone", "desc", "rare"]


# ---------- database ----------
def db():
    if "db" not in g:
        g.db = sqlite3.connect(DB_PATH)
        g.db.row_factory = sqlite3.Row
    return g.db


@app.teardown_appcontext
def close_db(_):
    conn = g.pop("db", None)
    if conn:
        conn.close()


def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.executescript("""
    CREATE TABLE IF NOT EXISTS bikes (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, brand TEXT, type TEXT,
      year INTEGER, km INTEGER, price INTEGER, city TEXT, spot TEXT, img TEXT,
      color TEXT, owner TEXT, phone TEXT, desc TEXT, rare INTEGER DEFAULT 0,
      is_seed INTEGER DEFAULT 0, owner_token TEXT, created_at REAL);
    CREATE TABLE IF NOT EXISTS rides (
      id INTEGER PRIMARY KEY AUTOINCREMENT, bike_id INTEGER, name TEXT, phone TEXT,
      date TEXT, created_at REAL);
    CREATE TABLE IF NOT EXISTS loan_applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT, bike_id INTEGER, name TEXT, phone TEXT,
      income INTEGER, price INTEGER, down_payment INTEGER, months INTEGER, rate REAL,
      emi INTEGER, created_at REAL);
    """)
    # Keep the catalogue bikes in sync with seed.json (adds new ones, refreshes photos/prices).
    seed = json.loads((BASE / "seed.json").read_text(encoding="utf-8"))
    for b in seed["bikes"]:
        vals = [int(b.get(c, 0)) if c == "rare" else b.get(c, "") for c in BIKE_COLS]
        if conn.execute("SELECT 1 FROM bikes WHERE id=? AND is_seed=1", (b["id"],)).fetchone():
            conn.execute("UPDATE bikes SET " + ",".join(c + "=?" for c in BIKE_COLS) + " WHERE id=?", vals + [b["id"]])
        else:
            conn.execute("INSERT OR IGNORE INTO bikes (id," + ",".join(BIKE_COLS) + ",is_seed,created_at) VALUES (?,"
                         + ",".join("?" * len(BIKE_COLS)) + ",1,?)", [b["id"]] + vals + [time.time()])
    conn.commit()
    conn.close()


def bike_json(r):
    d = {k: r[k] for k in ["id"] + BIKE_COLS}
    d["rare"] = bool(d["rare"])
    if not d["img"]:
        d.pop("img")
    return d


# ---------- validation ----------
def clean_bike(d):
    def text(k, n):
        return str(d.get(k, "")).strip()[:n]

    def num(k, lo, hi):
        try:
            v = int(float(d.get(k)))
        except (TypeError, ValueError):
            raise ValueError(f"{k} must be a number")
        if not lo <= v <= hi:
            raise ValueError(f"{k} must be between {lo} and {hi}")
        return v

    b = {"name": text("name", 80), "brand": text("brand", 40), "type": text("type", 20),
         "city": text("city", 40), "spot": text("spot", 60), "owner": text("owner", 5) or "1st",
         "desc": text("desc", 500), "color": text("color", 7) or "#c62828", "rare": 0}
    if not b["name"]:
        raise ValueError("name is required")
    if b["type"] not in TYPES:
        raise ValueError("invalid type")
    if not re.fullmatch(r"#[0-9a-fA-F]{6}", b["color"]):
        b["color"] = "#c62828"
    b["year"] = num("year", 1970, time.localtime().tm_year + 1)
    b["km"] = num("km", 0, 500000)
    b["price"] = num("price", 1000, 5000000)
    phone = re.sub(r"\D", "", str(d.get("phone", "")))[-10:]
    if not PHONE.match(phone):
        raise ValueError("enter a valid 10 digit mobile number")
    b["phone"] = phone
    img = str(d.get("img", ""))
    if img and not (img.startswith("data:image/jpeg;base64,") and len(img) < 1_500_000):
        raise ValueError("photo must be a JPEG under 1 MB")
    b["img"] = img
    return b


def emi_calc(price, down, months, rate):
    if not (1000 <= price <= 5_000_000):
        raise ValueError("invalid price")
    if not (0 <= down < price):
        raise ValueError("down payment must be less than the price")
    if not (3 <= months <= 60):
        raise ValueError("months must be between 3 and 60")
    if not (0 <= rate <= 36):
        raise ValueError("rate must be between 0 and 36")
    loan = price - down
    r = rate / 1200
    emi = loan / months if r == 0 else loan * r * (1 + r) ** months / ((1 + r) ** months - 1)
    bal, rows = float(loan), []
    for m in range(1, months + 1):
        interest = bal * r
        principal = emi - interest
        bal = max(0.0, bal - principal)
        rows.append({"month": m, "interest": round(interest), "principal": round(principal),
                     "balance": round(bal)})
    return {"price": price, "down_payment": down, "loan": loan, "months": months, "rate": rate,
            "emi": round(emi), "total_payable": round(emi * months),
            "total_interest": round(emi * months - loan), "schedule": rows}


def body():
    d = request.get_json(silent=True)
    if not isinstance(d, dict):
        raise ValueError("send a JSON body")
    return d


@app.after_request
def cors(resp):
    origin = os.environ.get("CORS_ORIGIN")
    if origin:
        resp.headers["Access-Control-Allow-Origin"] = origin
        resp.headers["Access-Control-Allow-Headers"] = "Content-Type, X-Owner-Token, X-Admin-Key"
        resp.headers["Access-Control-Allow-Methods"] = "GET, POST, DELETE, OPTIONS"
    return resp


@app.errorhandler(ValueError)
def bad(e):
    return jsonify(error=str(e)), 400


@app.errorhandler(413)
def too_big(_):
    return jsonify(error="upload too large"), 413


# ---------- public API ----------
@app.get("/api/health")
def health():
    return jsonify(ok=True)


@app.get("/api/places")
def places():
    return jsonify(json.loads((BASE / "seed.json").read_text(encoding="utf-8"))["places"])


@app.get("/api/bikes")
def bikes():
    rows = db().execute("SELECT * FROM bikes ORDER BY id DESC").fetchall()
    return jsonify([bike_json(r) for r in rows])


@app.get("/api/bikes/<int:bid>")
def bike(bid):
    r = db().execute("SELECT * FROM bikes WHERE id=?", (bid,)).fetchone()
    return (jsonify(bike_json(r)), 200) if r else (jsonify(error="bike not found"), 404)


@app.post("/api/bikes")
def add_bike():
    b = clean_bike(body())
    token = secrets.token_urlsafe(24)
    cur = db().execute(
        "INSERT INTO bikes (" + ",".join(BIKE_COLS) + ",is_seed,owner_token,created_at) VALUES ("
        + ",".join("?" * len(BIKE_COLS)) + ",0,?,?)",
        [b[c] for c in BIKE_COLS] + [token, time.time()])
    db().commit()
    return jsonify(id=cur.lastrowid, owner_token=token), 201


@app.delete("/api/bikes/<int:bid>")
def delete_bike(bid):
    r = db().execute("SELECT is_seed, owner_token FROM bikes WHERE id=?", (bid,)).fetchone()
    if not r:
        return jsonify(error="bike not found"), 404
    sent = request.headers.get("X-Owner-Token", "")
    if r["is_seed"] or not r["owner_token"] or not hmac.compare_digest(sent, r["owner_token"]):
        return jsonify(error="you can only delete your own listing"), 403
    db().execute("DELETE FROM bikes WHERE id=?", (bid,))
    db().commit()
    return jsonify(ok=True)


@app.post("/api/emi")
def emi():
    d = body()
    try:
        price, down = int(d["price"]), int(d.get("down_payment", 0))
        months, rate = int(d["months"]), float(d["rate"])
    except (KeyError, TypeError, ValueError):
        raise ValueError("price, months and rate are required numbers")
    return jsonify(emi_calc(price, down, months, rate))


@app.post("/api/rides")
def ride():
    d = body()
    phone = re.sub(r"\D", "", str(d.get("phone", "")))[-10:]
    name, date = str(d.get("name", "")).strip()[:60], str(d.get("date", ""))[:10]
    if not name or not PHONE.match(phone) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", date):
        raise ValueError("name, valid mobile number and date are required")
    db().execute("INSERT INTO rides (bike_id,name,phone,date,created_at) VALUES (?,?,?,?,?)",
                 (d.get("bike_id"), name, phone, date, time.time()))
    db().commit()
    return jsonify(ok=True), 201


@app.post("/api/loan-applications")
def loan_application():
    d = body()
    phone = re.sub(r"\D", "", str(d.get("phone", "")))[-10:]
    name = str(d.get("name", "")).strip()[:60]
    if not name or not PHONE.match(phone):
        raise ValueError("name and valid mobile number are required")
    try:
        income = int(d.get("income") or 0)
        c = emi_calc(int(d["price"]), int(d.get("down_payment", 0)), int(d["months"]), float(d["rate"]))
    except (KeyError, TypeError, ValueError) as e:
        raise ValueError(str(e) or "invalid loan details")
    db().execute(
        "INSERT INTO loan_applications (bike_id,name,phone,income,price,down_payment,months,rate,emi,created_at)"
        " VALUES (?,?,?,?,?,?,?,?,?,?)",
        (d.get("bike_id"), name, phone, income, c["price"], c["down_payment"], c["months"], c["rate"],
         c["emi"], time.time()))
    db().commit()
    return jsonify(ok=True, emi=c["emi"]), 201


# ---------- admin (set ADMIN_KEY to enable) ----------
def admin_ok():
    return ADMIN_KEY and hmac.compare_digest(request.headers.get("X-Admin-Key", ""), ADMIN_KEY)


@app.get("/api/admin/<what>")
def admin(what):
    table = {"rides": "rides", "loans": "loan_applications"}.get(what)
    if not table or not admin_ok():
        return jsonify(error="forbidden"), 403
    rows = db().execute(f"SELECT * FROM {table} ORDER BY id DESC").fetchall()
    return jsonify([dict(r) for r in rows])


# ---------- serve the built React site (after `npm run build`) ----------
@app.get("/", defaults={"path": ""})
@app.get("/<path:path>")
def spa(path):
    if path.startswith("api/") or not DIST.exists():
        return jsonify(error="not found"), 404
    if path and (DIST / path).is_file():
        return send_from_directory(DIST, path)
    return send_from_directory(DIST, "index.html")


init_db()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.environ.get("PORT", 5001)), debug=False)
