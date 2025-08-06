from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import os
import uuid
from pymongo import MongoClient

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
MONGO_URL = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
client = MongoClient(MONGO_URL)
db = client['maintenance_app']

# Collections
services_collection = db['services']
bookings_collection = db['bookings']
customers_collection = db['customers']

# Pydantic models
class Service(BaseModel):
    id: Optional[str] = None
    name_ar: str
    name_en: str
    description_ar: str
    description_en: str
    price_range: str
    category: str
    image_url: str
    features_ar: List[str]
    features_en: List[str]

class Customer(BaseModel):
    id: Optional[str] = None
    name: str
    phone: str
    email: Optional[str] = None
    address: str
    city: str
    district: str

class Booking(BaseModel):
    id: Optional[str] = None
    customer_id: str
    service_id: str
    service_name: str
    preferred_date: str
    preferred_time: str
    problem_description: str
    status: str = "pending"  # pending, confirmed, in_progress, completed, cancelled
    created_at: Optional[datetime] = None
    technician_name: Optional[str] = None
    price: Optional[float] = None

class BookingRequest(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: Optional[str] = None
    customer_address: str
    customer_city: str
    customer_district: str
    service_id: str
    service_name: str
    preferred_date: str
    preferred_time: str
    problem_description: str

# Initialize services data
@app.on_event("startup")
async def startup_event():
    # Check if services exist, if not, create default ones
    if services_collection.count_documents({}) == 0:
        default_services = [
            {
                "id": str(uuid.uuid4()),
                "name_ar": "خدمات السباكة",
                "name_en": "Plumbing Services",
                "description_ar": "إصلاح جميع مشاكل السباكة من تسريبات وانسدادات وتركيب أدوات صحية",
                "description_en": "Complete plumbing solutions for leaks, blockages, and fixture installations",
                "price_range": "50 - 300 ريال",
                "category": "plumbing",
                "image_url": "https://images.unsplash.com/photo-1723988429049-0a42e45e8501?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njl8MHwxfHNlYXJjaHwyfHxwbHVtYmluZyUyMHJlcGFpcnxlbnwwfHx8fDE3NTQ0ODI4MTB8MA&ixlib=rb-4.1.0&q=85",
                "features_ar": ["إصلاح التسريبات", "فتح الانسدادات", "تركيب الأدوات الصحية", "صيانة دورية"],
                "features_en": ["Leak repairs", "Drain clearing", "Fixture installation", "Regular maintenance"]
            },
            {
                "id": str(uuid.uuid4()),
                "name_ar": "الخدمات الكهربائية",
                "name_en": "Electrical Services", 
                "description_ar": "أعمال الكهرباء والصيانة الكهربائية وتركيب الإضاءة والمفاتيح",
                "description_en": "Electrical work, maintenance, lighting and switch installation",
                "price_range": "80 - 500 ريال",
                "category": "electrical",
                "image_url": "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1NzZ8MHwxfHNlYXJjaHwxfHxlbGVjdHJpY2FsJTIwc2VydmljZXN8ZW58MHx8fHwxNzU0NDgyODE0fDA&ixlib=rb-4.1.0&q=85",
                "features_ar": ["إصلاح الأعطال", "تركيب الإضاءة", "تمديدات كهربائية", "فحص الأمان"],
                "features_en": ["Fault repairs", "Lighting installation", "Electrical extensions", "Safety inspections"]
            },
            {
                "id": str(uuid.uuid4()),
                "name_ar": "صيانة وتنظيف المكيفات",
                "name_en": "AC Maintenance & Cleaning",
                "description_ar": "صيانة وتنظيف وإصلاح جميع أنواع المكيفات السبليت والشباك",
                "description_en": "Complete AC maintenance, cleaning and repair for all types",
                "price_range": "100 - 400 ريال", 
                "category": "ac",
                "image_url": "https://images.unsplash.com/photo-1505798577917-a65157d3320a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDJ8MHwxfHNlYXJjaHwxfHxob21lJTIwbWFpbnRlbmFuY2V8ZW58MHx8fHwxNzU0NDgyODA1fDA&ixlib=rb-4.1.0&q=85",
                "features_ar": ["تنظيف المكيفات", "تعبئة الغاز", "إصلاح الأعطال", "صيانة دورية"],
                "features_en": ["AC cleaning", "Gas refilling", "Fault repairs", "Regular maintenance"]
            },
            {
                "id": str(uuid.uuid4()),
                "name_ar": "أعمال النجارة والتركيب",
                "name_en": "Carpentry & Installation",
                "description_ar": "تركيب الأثاث وإصلاح الخشبيات وأعمال النجارة المنزلية",
                "description_en": "Furniture installation, wood repairs and home carpentry work",
                "price_range": "70 - 600 ريال",
                "category": "carpentry", 
                "image_url": "https://images.unsplash.com/photo-1676311396794-f14881e9daaa?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDJ8MHwxfHNlYXJjaHwyfHxob21lJTIwbWFpbnRlbmFuY2V8ZW58MHx8fHwxNzU0NDgyODA1fDA&ixlib=rb-4.1.0&q=85",
                "features_ar": ["تركيب الأثاث", "إصلاح الأبواب", "تركيب الرفوف", "أعمال خشبية"],
                "features_en": ["Furniture assembly", "Door repairs", "Shelf installation", "Wood work"]
            },
            {
                "id": str(uuid.uuid4()),
                "name_ar": "خدمات التنظيف الشاملة",
                "name_en": "Complete Cleaning Services",
                "description_ar": "تنظيف المنازل والشقق والفلل بأحدث المعدات والمواد",
                "description_en": "Home, apartment and villa cleaning with modern equipment",
                "price_range": "150 - 800 ريال",
                "category": "cleaning",
                "image_url": "https://images.unsplash.com/photo-1621905251918-48416bd8575a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1NzZ8MHwxfHNlYXJjaHwyfHxlbGVjdHJpY2FsJTIwc2VydmljZXN8ZW58MHx8fHwxNzU0NDgyODE0fDA&ixlib=rb-4.1.0&q=85",
                "features_ar": ["تنظيف شامل", "تنظيف الخزانات", "تنظيف السجاد", "تعقيم وتطهير"],
                "features_en": ["Deep cleaning", "Tank cleaning", "Carpet cleaning", "Sanitization"]
            },
            {
                "id": str(uuid.uuid4()),
                "name_ar": "الصيانة العامة",
                "name_en": "General Maintenance",
                "description_ar": "أعمال الصيانة العامة والإصلاحات المنزلية المتنوعة",
                "description_en": "General maintenance work and various home repairs",
                "price_range": "60 - 400 ريال",
                "category": "general",
                "image_url": "https://images.pexels.com/photos/8488035/pexels-photo-8488035.jpeg",
                "features_ar": ["أعمال الدهانات", "إصلاح النوافذ", "صيانة عامة", "إصلاحات متنوعة"],
                "features_en": ["Painting work", "Window repairs", "General maintenance", "Various repairs"]
            }
        ]
        services_collection.insert_many(default_services)

# API Routes
@app.get("/api/services")
async def get_services():
    services = list(services_collection.find({}, {"_id": 0}))
    return {"services": services}

@app.get("/api/services/{service_id}")
async def get_service(service_id: str):
    service = services_collection.find_one({"id": service_id}, {"_id": 0})
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    return service

@app.post("/api/bookings")
async def create_booking(booking_request: BookingRequest):
    # Create or find customer
    customer_data = {
        "id": str(uuid.uuid4()),
        "name": booking_request.customer_name,
        "phone": booking_request.customer_phone,
        "email": booking_request.customer_email,
        "address": booking_request.customer_address,
        "city": booking_request.customer_city,
        "district": booking_request.customer_district
    }
    
    # Check if customer exists
    existing_customer = customers_collection.find_one({"phone": booking_request.customer_phone})
    if existing_customer:
        customer_id = existing_customer["id"]
        # Update customer info
        customers_collection.update_one({"phone": booking_request.customer_phone}, {"$set": customer_data})
    else:
        customers_collection.insert_one(customer_data)
        customer_id = customer_data["id"]
    
    # Create booking
    booking_data = {
        "id": str(uuid.uuid4()),
        "customer_id": customer_id,
        "service_id": booking_request.service_id,
        "service_name": booking_request.service_name,
        "preferred_date": booking_request.preferred_date,
        "preferred_time": booking_request.preferred_time,
        "problem_description": booking_request.problem_description,
        "status": "pending",
        "created_at": datetime.now().isoformat(),
        "technician_name": None,
        "price": None
    }
    
    bookings_collection.insert_one(booking_data)
    return {"message": "تم إرسال طلبك بنجاح! سيتم التواصل معك قريباً", "booking_id": booking_data["id"]}

@app.get("/api/bookings/{phone}")
async def get_customer_bookings(phone: str):
    # Find customer
    customer = customers_collection.find_one({"phone": phone})
    if not customer:
        return {"bookings": []}
    
    # Get bookings
    bookings = list(bookings_collection.find({"customer_id": customer["id"]}, {"_id": 0}))
    return {"bookings": bookings}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "message": "خدمات الصيانة المنزلية - السعودية"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)