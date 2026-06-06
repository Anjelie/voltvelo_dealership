from pydantic import BaseModel, EmailStr
from typing import Optional, Literal, Union
from annotated_types import Annotated

# ── Base ──────────────────────────────────────────────────────────────────────

class VehicleBase(BaseModel):
    name: str
    brand: str
    price: float
    stock_count: int = 0
    description: Optional[str] = None
    image_url: Optional[str] = None
    color: Optional[str] = None
    year: Optional[int] = None

# ── Electric Car ──────────────────────────────────────────────────────────────

class ElectricCarCreate(VehicleBase):
    vehicle_type: Literal["electric_car"] = "electric_car"
    range_km: int
    battery_kwh: float
    charge_time_hours: float
    motor_power_kw: int
    acceleration_0_100: Optional[float] = None
    top_speed_kmh: Optional[int] = None

class ElectricCarResponse(ElectricCarCreate):
    id: int
    class Config:
        from_attributes = True

# ── Cargo Bike ────────────────────────────────────────────────────────────────

class CargoBikeCreate(VehicleBase):
    vehicle_type: Literal["cargo_bike"] = "cargo_bike"
    payload_kg: int
    gear_count: int
    electric_assist: bool
    assist_range_km: Optional[int] = None
    frame_size: Optional[str] = None
    cargo_volume_liters: Optional[int] = None

class CargoBikeResponse(CargoBikeCreate):
    id: int
    class Config:
        from_attributes = True

# ── Union types (for polymorphic endpoints) ───────────────────────────────────

VehicleCreate = Union[ElectricCarCreate, CargoBikeCreate]
VehicleResponse = Union[ElectricCarResponse, CargoBikeResponse]

# ── Enquiry ───────────────────────────────────────────────────────────────────

class EnquiryCreate(BaseModel):
    vehicle_id: int
    name: str
    email: str
    phone: Optional[str] = None
    message: Optional[str] = None
    enquiry_type: Literal["general", "test_drive", "financing"] = "general"

class EnquiryResponse(EnquiryCreate):
    id: int
    created_at: Optional[str] = None
    class Config:
        from_attributes = True

# ── AI Search ─────────────────────────────────────────────────────────────────

class AISearchRequest(BaseModel):
    query: str

class AISearchFilters(BaseModel):
    vehicle_type: Optional[str] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    min_range_km: Optional[int] = None
    electric_assist: Optional[bool] = None
    min_payload_kg: Optional[int] = None
    in_stock_only: Optional[bool] = None
    keywords: Optional[list[str]] = None

class AISearchResponse(BaseModel):
    filters: AISearchFilters
    interpreted_as: str
    results: list[dict]
