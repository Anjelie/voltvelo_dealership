from sqlalchemy import Column, Integer, String, Float, Boolean, Text
from database import Base

class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    brand = Column(String, nullable=False)
    price = Column(Float, nullable=False)
    stock_count = Column(Integer, default=0)
    vehicle_type = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    image_url = Column(String, nullable=True)
    color = Column(String, nullable=True)
    year = Column(Integer, nullable=True)

    # Electric car specific
    range_km = Column(Integer, nullable=True)
    battery_kwh = Column(Float, nullable=True)
    charge_time_hours = Column(Float, nullable=True)
    motor_power_kw = Column(Integer, nullable=True)
    acceleration_0_100 = Column(Float, nullable=True)
    top_speed_kmh = Column(Integer, nullable=True)

    # Cargo bike specific
    payload_kg = Column(Integer, nullable=True)
    gear_count = Column(Integer, nullable=True)
    electric_assist = Column(Boolean, nullable=True)
    assist_range_km = Column(Integer, nullable=True)
    frame_size = Column(String, nullable=True)
    cargo_volume_liters = Column(Integer, nullable=True)


class Enquiry(Base):
    __tablename__ = "enquiries"

    id = Column(Integer, primary_key=True, index=True)
    vehicle_id = Column(Integer, nullable=False)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    phone = Column(String, nullable=True)
    message = Column(Text, nullable=True)
    enquiry_type = Column(String, default="general")
    created_at = Column(String, nullable=True)
    ai_summary = Column(Text, nullable=True)
