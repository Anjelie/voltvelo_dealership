from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_
from database import get_db
from models import Vehicle
from schemas import AISearchRequest
from routers.vehicles import vehicle_to_dict
import anthropic
import json
import os

router = APIRouter()

SYSTEM_PROMPT = """You are a vehicle search assistant for VoltVelo, a German dealership selling electric cars and cargo bikes.

The user will give you a natural language query. You must extract structured search filters from it and return ONLY valid JSON, no other text.

Return this exact JSON structure:
{
  "vehicle_type": "electric_car" | "cargo_bike" | null,
  "min_price": number | null,
  "max_price": number | null,
  "min_range_km": number | null,
  "electric_assist": true | false | null,
  "min_payload_kg": number | null,
  "in_stock_only": true | false | null,
  "keywords": ["keyword1", "keyword2"] | [],
  "interpreted_as": "short human-readable summary of what you understood"
}

Rules:
- Prices are in EUR. If user says "under 5000" treat as max_price 5000.
- Range is in km. If user says "300 miles" convert to ~480km.
- If user mentions "family", "carrying kids", "cargo", lean toward cargo_bike.
- If user mentions "fast", "highway", "long distance", lean toward electric_car.
- Always populate interpreted_as with a friendly 1-sentence summary.
- Return ONLY the JSON object, no markdown, no explanation."""

@router.post("/ai")
def ai_search(payload: AISearchRequest, db: Session = Depends(get_db)):
    api_key = os.environ.get("APIKEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="ANTHROPIC_API_KEY not configured")

    client = anthropic.Anthropic(api_key=api_key)

    try:
        message = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=500,
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": payload.query}]
        )
        raw = message.content[0].text.strip()
        filters = json.loads(raw)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI parsing failed: {str(e)}")

    interpreted_as = filters.pop("interpreted_as", "Searching based on your query")

    # Build DB query from extracted filters
    q = db.query(Vehicle)

    if filters.get("vehicle_type"):
        q = q.filter(Vehicle.vehicle_type == filters["vehicle_type"])
    if filters.get("min_price") is not None:
        q = q.filter(Vehicle.price >= filters["min_price"])
    if filters.get("max_price") is not None:
        q = q.filter(Vehicle.price <= filters["max_price"])
    if filters.get("min_range_km") is not None:
        q = q.filter(Vehicle.range_km >= filters["min_range_km"])
    if filters.get("electric_assist") is not None:
        q = q.filter(Vehicle.electric_assist == filters["electric_assist"])
    if filters.get("min_payload_kg") is not None:
        q = q.filter(Vehicle.payload_kg >= filters["min_payload_kg"])
    if filters.get("in_stock_only"):
        q = q.filter(Vehicle.stock_count > 0)
    if filters.get("keywords"):
        keyword_filters = []
        for kw in filters["keywords"]:
            term = f"%{kw}%"
            keyword_filters.append(Vehicle.name.ilike(term))
            keyword_filters.append(Vehicle.brand.ilike(term))
            keyword_filters.append(Vehicle.description.ilike(term))
        q = q.filter(or_(*keyword_filters))

    results = [vehicle_to_dict(v) for v in q.all()]

    return {
        "filters": filters,
        "interpreted_as": interpreted_as,
        "results": results
    }
