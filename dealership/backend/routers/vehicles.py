from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from database import get_db
from models import Vehicle
from schemas import ElectricCarCreate, CargoBikeCreate
from typing import Optional
import json

router = APIRouter()

def vehicle_to_dict(v: Vehicle) -> dict:
    d = {
        "id": v.id,
        "name": v.name,
        "brand": v.brand,
        "price": v.price,
        "stock_count": v.stock_count,
        "vehicle_type": v.vehicle_type,
        "description": v.description,
        "image_url": v.image_url,
        "color": v.color,
        "year": v.year,
    }
    if v.vehicle_type == "electric_car":
        d.update({
            "range_km": v.range_km,
            "battery_kwh": v.battery_kwh,
            "charge_time_hours": v.charge_time_hours,
            "motor_power_kw": v.motor_power_kw,
            "acceleration_0_100": v.acceleration_0_100,
            "top_speed_kmh": v.top_speed_kmh,
        })
    elif v.vehicle_type == "cargo_bike":
        d.update({
            "payload_kg": v.payload_kg,
            "gear_count": v.gear_count,
            "electric_assist": v.electric_assist,
            "assist_range_km": v.assist_range_km,
            "frame_size": v.frame_size,
            "cargo_volume_liters": v.cargo_volume_liters,
        })
    return d

@router.get("/")
def list_vehicles(
    vehicle_type: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None),
    max_price: Optional[float] = Query(None),
    in_stock: Optional[bool] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    q = db.query(Vehicle)
    if vehicle_type:
        q = q.filter(Vehicle.vehicle_type == vehicle_type)
    if min_price is not None:
        q = q.filter(Vehicle.price >= min_price)
    if max_price is not None:
        q = q.filter(Vehicle.price <= max_price)
    if in_stock:
        q = q.filter(Vehicle.stock_count > 0)
    if search:
        term = f"%{search}%"
        q = q.filter(or_(Vehicle.name.ilike(term), Vehicle.brand.ilike(term), Vehicle.description.ilike(term)))
    return [vehicle_to_dict(v) for v in q.all()]

@router.get("/{vehicle_id}")
def get_vehicle(vehicle_id: int, db: Session = Depends(get_db)):
    v = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    if not v:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return vehicle_to_dict(v)

@router.post("/", status_code=201)
def create_vehicle(payload: dict, db: Session = Depends(get_db)):
    v = Vehicle(**payload)
    db.add(v)
    db.commit()
    db.refresh(v)
    return vehicle_to_dict(v)

@router.patch("/{vehicle_id}")
def update_vehicle(vehicle_id: int, payload: dict, db: Session = Depends(get_db)):
    v = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    if not v:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    for key, val in payload.items():
        if hasattr(v, key):
            setattr(v, key, val)
    db.commit()
    db.refresh(v)
    return vehicle_to_dict(v)

@router.delete("/{vehicle_id}", status_code=204)
def delete_vehicle(vehicle_id: int, db: Session = Depends(get_db)):
    v = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    if not v:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    db.delete(v)
    db.commit()
