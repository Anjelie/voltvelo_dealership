from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import anthropic
import json
import os

router = APIRouter()

SYSTEM_PROMPT = """You are an inventory assistant for VoltVelo, a German vehicle dealership.

The admin will describe a new vehicle in plain language. Extract structured data and return ONLY valid JSON, no other text.

Return this exact JSON structure:
{
  "vehicle_type": "electric_car" | "cargo_bike",
  "name": "model name string",
  "brand": "brand name string",
  "price": number (EUR, no symbols),
  "stock_count": number (default 1 if not mentioned),
  "color": "color string or null",
  "year": number (current year if not mentioned),
  "description": "a professional 1-2 sentence German description of this vehicle",

  // Electric car fields (null if cargo_bike):
  "range_km": number | null,
  "battery_kwh": number | null,
  "charge_time_hours": number | null,
  "motor_power_kw": number | null,
  "acceleration_0_100": number | null,
  "top_speed_kmh": number | null,

  // Cargo bike fields (null if electric_car):
  "payload_kg": number | null,
  "gear_count": number | null,
  "electric_assist": boolean | null,
  "assist_range_km": number | null,
  "frame_size": "S" | "M" | "L" | "XL" | "Universal" | null,
  "cargo_volume_liters": number | null
}

Rules:
- Infer vehicle_type from context. Mentions of range, charging, kWh → electric_car. Mentions of cargo, payload, kids, delivery → cargo_bike.
- Fill in reasonable defaults for any missing technical specs based on the price and vehicle type.
- Write the description in German, professional dealership tone.
- Return ONLY the JSON object. No markdown, no explanation."""

class AdminAIRequest(BaseModel):
    description: str

@router.post("/parse-vehicle")
def parse_vehicle_description(payload: AdminAIRequest):
    api_key = os.environ.get("APIKEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="ANTHROPIC_API_KEY not configured")

    client = anthropic.Anthropic(api_key=api_key)

    try:
        message = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=800,
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": payload.description}]
        )
        raw = message.content[0].text.strip()
        parsed = json.loads(raw)
        return {"vehicle": parsed, "success": True}
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="AI returned invalid JSON")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI parsing failed: {str(e)}")
