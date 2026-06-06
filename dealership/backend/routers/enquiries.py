from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Enquiry, Vehicle
from schemas import EnquiryCreate
from datetime import datetime
import anthropic
import os

router = APIRouter()

SUMMARY_PROMPT = """You are an assistant for VoltVelo, a German vehicle dealership.

Given an enquiry from a customer, write a single concise sentence (in English) that summarises the customer's intent for the dealership staff.

Focus on: what they want, what type of enquiry it is, and any key details.
Example: "Maria is requesting a test drive for the FamilienLast Duo and mentioned she needs space for three children."

Return ONLY the summary sentence, no other text."""

def generate_enquiry_summary(vehicle_name: str, enquiry_type: str, name: str, message: str) -> str:
    api_key = os.environ.get("ANTHROPIC_API_KEY")
    if not api_key:
        return f"{name} submitted a {enquiry_type} enquiry for {vehicle_name}."
    try:
        client = anthropic.Anthropic(api_key=api_key)
        user_msg = f"Vehicle: {vehicle_name}\nEnquiry type: {enquiry_type}\nCustomer name: {name}\nMessage: {message or 'No message provided'}"
        message_resp = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=120,
            system=SUMMARY_PROMPT,
            messages=[{"role": "user", "content": user_msg}]
        )
        return message_resp.content[0].text.strip()
    except:
        return f"{name} submitted a {enquiry_type} enquiry for {vehicle_name}."

@router.post("/", status_code=201)
def create_enquiry(payload: EnquiryCreate, db: Session = Depends(get_db)):
    vehicle = db.query(Vehicle).filter(Vehicle.id == payload.vehicle_id).first()
    vehicle_name = f"{vehicle.brand} {vehicle.name}" if vehicle else "Unknown Vehicle"

    ai_summary = generate_enquiry_summary(
        vehicle_name=vehicle_name,
        enquiry_type=payload.enquiry_type,
        name=payload.name,
        message=payload.message or ""
    )

    e = Enquiry(
        **payload.model_dump(),
        created_at=datetime.utcnow().isoformat(),
        ai_summary=ai_summary
    )
    db.add(e)
    db.commit()
    db.refresh(e)
    return {"id": e.id, "message": "Anfrage erhalten. Wir melden uns innerhalb von 24 Stunden."}

@router.get("/")
def list_enquiries(db: Session = Depends(get_db)):
    enquiries = db.query(Enquiry).order_by(Enquiry.id.desc()).all()
    result = []
    for e in enquiries:
        vehicle = db.query(Vehicle).filter(Vehicle.id == e.vehicle_id).first()
        result.append({
            "id": e.id,
            "vehicle_id": e.vehicle_id,
            "vehicle_name": f"{vehicle.brand} {vehicle.name}" if vehicle else "Unknown",
            "name": e.name,
            "email": e.email,
            "phone": e.phone,
            "message": e.message,
            "enquiry_type": e.enquiry_type,
            "created_at": e.created_at,
            "ai_summary": e.ai_summary,
        })
    return result
