"""
Run this once to seed the database: python seed.py
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from database import SessionLocal, engine, Base
from models import Vehicle

Base.metadata.create_all(bind=engine)

VEHICLES = [
    # ── Electric Cars ─────────────────────────────────────────────────────────
    {
        "name": "Model E 75",
        "brand": "Voltwerk",
        "price": 42990.0,
        "stock_count": 3,
        "vehicle_type": "electric_car",
        "description": "The Voltwerk Model E 75 is a premium German-engineered electric sedan with exceptional build quality and a class-leading range of 520km. Perfect for Autobahn cruising and daily commuting alike.",
        "image_url": "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800",
        "color": "Graphit Metallic",
        "year": 2024,
        "range_km": 520,
        "battery_kwh": 75.0,
        "charge_time_hours": 0.5,
        "motor_power_kw": 204,
        "acceleration_0_100": 6.8,
        "top_speed_kmh": 180,
    },
    {
        "name": "StadtFlitzer S",
        "brand": "Elektra",
        "price": 28490.0,
        "stock_count": 5,
        "vehicle_type": "electric_car",
        "description": "Nimble and efficient, the StadtFlitzer S is built for urban Germany. Compact dimensions, tight turning radius, and intelligent parking assist make city life effortless.",
        "image_url": "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800",
        "color": "Arktisweiss",
        "year": 2024,
        "range_km": 340,
        "battery_kwh": 45.0,
        "charge_time_hours": 0.7,
        "motor_power_kw": 135,
        "acceleration_0_100": 8.2,
        "top_speed_kmh": 160,
    },
    {
        "name": "FernFahrt Pro",
        "brand": "Voltwerk",
        "price": 61490.0,
        "stock_count": 1,
        "vehicle_type": "electric_car",
        "description": "Designed for Germany's long-distance drivers. The FernFahrt Pro features an 800V architecture for ultra-fast charging, a 650km range, and a spacious premium interior with panoramic roof.",
        "image_url": "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800",
        "color": "Midnacht Blau",
        "year": 2025,
        "range_km": 650,
        "battery_kwh": 100.0,
        "charge_time_hours": 0.35,
        "motor_power_kw": 350,
        "acceleration_0_100": 4.2,
        "top_speed_kmh": 250,
    },
    {
        "name": "Kompakt EV 40",
        "brand": "Fahrstrom",
        "price": 22990.0,
        "stock_count": 8,
        "vehicle_type": "electric_car",
        "description": "Germany's most affordable premium EV. The Kompakt EV 40 makes electric mobility accessible without compromise. BAFA-förderungsfähig (eligible for state subsidy).",
        "image_url": "https://images.unsplash.com/photo-1536700503279-b813bb7c4bbd?w=800",
        "color": "Sonnengelb",
        "year": 2024,
        "range_km": 290,
        "battery_kwh": 40.0,
        "charge_time_hours": 1.0,
        "motor_power_kw": 100,
        "acceleration_0_100": 10.5,
        "top_speed_kmh": 150,
    },
    {
        "name": "FamilienVan X7",
        "brand": "Elektra",
        "price": 54990.0,
        "stock_count": 2,
        "vehicle_type": "electric_car",
        "description": "Seven seats, 480km range, and a cavernous boot. The FamilienVan X7 is the electric answer to Germany's Familienurlaub. Class III child seat anchor points on all rear seats.",
        "image_url": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800",
        "color": "Moosgrün Metallic",
        "year": 2025,
        "range_km": 480,
        "battery_kwh": 90.0,
        "charge_time_hours": 0.45,
        "motor_power_kw": 280,
        "acceleration_0_100": 5.9,
        "top_speed_kmh": 200,
    },

    # ── Cargo Bikes ───────────────────────────────────────────────────────────
    {
        "name": "LastenRad Cargo 120",
        "brand": "VeloFracht",
        "price": 3990.0,
        "stock_count": 6,
        "vehicle_type": "cargo_bike",
        "description": "Germany's best-selling cargo bike. The LastenRad Cargo 120 can carry up to two children or 120kg of groceries with ease. Bosch e-assist system provides support up to 25 km/h.",
        "image_url": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
        "color": "Moosgrün",
        "year": 2024,
        "payload_kg": 120,
        "gear_count": 8,
        "electric_assist": True,
        "assist_range_km": 80,
        "frame_size": "Universal",
        "cargo_volume_liters": 220,
    },
    {
        "name": "KurierPro X",
        "brand": "UrbanLast",
        "price": 5490.0,
        "stock_count": 4,
        "vehicle_type": "cargo_bike",
        "description": "Built for delivery professionals. Waterproof cargo box, GPS bracket, and reinforced frame. The KurierPro X is trusted by courier services across Berlin, Hamburg, and Munich.",
        "image_url": "https://images.unsplash.com/photo-1571333250630-f0230c320b6d?w=800",
        "color": "Industriegrau",
        "year": 2024,
        "payload_kg": 180,
        "gear_count": 11,
        "electric_assist": True,
        "assist_range_km": 120,
        "frame_size": "XL",
        "cargo_volume_liters": 300,
    },
    {
        "name": "FamilienLast Duo",
        "brand": "VeloFracht",
        "price": 4290.0,
        "stock_count": 3,
        "vehicle_type": "cargo_bike",
        "description": "Designed for families. The FamilienLast Duo seats two children in its enclosed front box, complete with seatbelts and weather cover. Rain canopy included.",
        "image_url": "https://images.unsplash.com/photo-1502744688674-c619d1586c9e?w=800",
        "color": "Himmelblau",
        "year": 2024,
        "payload_kg": 100,
        "gear_count": 8,
        "electric_assist": True,
        "assist_range_km": 70,
        "frame_size": "Medium",
        "cargo_volume_liters": 180,
    },
    {
        "name": "EcoLast Klassik",
        "brand": "PedalWerk",
        "price": 1890.0,
        "stock_count": 7,
        "vehicle_type": "cargo_bike",
        "description": "The purist's cargo bike. No motor, no complexity — just a beautifully engineered steel frame and a generous 200-litre front box. Ideal for market runs and short city errands.",
        "image_url": "https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=800",
        "color": "Cremeweiß",
        "year": 2024,
        "payload_kg": 90,
        "gear_count": 7,
        "electric_assist": False,
        "assist_range_km": None,
        "frame_size": "Standard",
        "cargo_volume_liters": 200,
    },
    {
        "name": "SpeedCargo S45",
        "brand": "UrbanLast",
        "price": 7990.0,
        "stock_count": 2,
        "vehicle_type": "cargo_bike",
        "description": "45 km/h speed pedelec with S-class Bosch motor. The SpeedCargo S45 requires a driving licence but rewards you with genuine car-replacement capability on German roads.",
        "image_url": "https://images.unsplash.com/photo-1502744688674-c619d1586c9e?w=800",
        "color": "Racingschwarz",
        "year": 2025,
        "payload_kg": 150,
        "gear_count": 11,
        "electric_assist": True,
        "assist_range_km": 150,
        "frame_size": "Large",
        "cargo_volume_liters": 260,
    },
]

def seed():
    db = SessionLocal()
    existing = db.query(Vehicle).count()
    if existing > 0:
        print(f"Database already has {existing} vehicles. Skipping seed.")
        db.close()
        return

    for data in VEHICLES:
        v = Vehicle(**data)
        db.add(v)

    db.commit()
    db.close()
    print(f"✅ Seeded {len(VEHICLES)} vehicles successfully.")

if __name__ == "__main__":
    seed()
