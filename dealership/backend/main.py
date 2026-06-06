from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import vehicles, enquiries, search
from routers import admin_ai
from database import engine, Base

Base.metadata.create_all(bind=engine)

app = FastAPI(title="VoltVelo Dealership API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(vehicles.router, prefix="/api/vehicles", tags=["vehicles"])
app.include_router(enquiries.router, prefix="/api/enquiries", tags=["enquiries"])
app.include_router(search.router, prefix="/api/search", tags=["search"])
app.include_router(admin_ai.router, prefix="/api/admin", tags=["admin"])

@app.get("/")
def root():
    return {"message": "VoltVelo API running"}
