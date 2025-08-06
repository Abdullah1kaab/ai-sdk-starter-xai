import requests
import sys
import json
from datetime import datetime, timedelta

class BackendAPITester:
    def __init__(self, base_url="https://37ea8230-1ca8-44a2-b3c9-b67159dbf22b.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "name": name,
            "success": success,
            "details": details
        })

    def test_health_check(self):
        """Test health check endpoint"""
        try:
            response = requests.get(f"{self.base_url}/api/health", timeout=10)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                expected_keys = ["status", "message"]
                has_keys = all(key in data for key in expected_keys)
                success = has_keys and data["status"] == "healthy"
                details = f"Status: {response.status_code}, Data: {data}" if success else f"Missing keys or wrong status: {data}"
            else:
                details = f"Status: {response.status_code}, Response: {response.text}"
                
            self.log_test("Health Check", success, details)
            return success
            
        except Exception as e:
            self.log_test("Health Check", False, f"Exception: {str(e)}")
            return False

    def test_get_services(self):
        """Test getting all services"""
        try:
            response = requests.get(f"{self.base_url}/api/services", timeout=10)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                services = data.get("services", [])
                success = len(services) == 6  # Should have 6 default services
                
                if success:
                    # Check service structure
                    required_fields = ["id", "name_ar", "name_en", "description_ar", "description_en", 
                                     "price_range", "category", "image_url", "features_ar", "features_en"]
                    
                    for service in services:
                        if not all(field in service for field in required_fields):
                            success = False
                            break
                    
                    details = f"Found {len(services)} services with correct structure" if success else "Services missing required fields"
                else:
                    details = f"Expected 6 services, got {len(services)}"
            else:
                details = f"Status: {response.status_code}, Response: {response.text}"
                
            self.log_test("Get Services", success, details)
            return success, data.get("services", []) if success else []
            
        except Exception as e:
            self.log_test("Get Services", False, f"Exception: {str(e)}")
            return False, []

    def test_get_specific_service(self, service_id):
        """Test getting a specific service"""
        try:
            response = requests.get(f"{self.base_url}/api/services/{service_id}", timeout=10)
            success = response.status_code == 200
            
            if success:
                service = response.json()
                required_fields = ["id", "name_ar", "name_en", "description_ar", "description_en", 
                                 "price_range", "category", "image_url", "features_ar", "features_en"]
                success = all(field in service for field in required_fields)
                details = "Service retrieved with correct structure" if success else "Service missing required fields"
            else:
                details = f"Status: {response.status_code}, Response: {response.text}"
                
            self.log_test("Get Specific Service", success, details)
            return success
            
        except Exception as e:
            self.log_test("Get Specific Service", False, f"Exception: {str(e)}")
            return False

    def test_create_booking(self):
        """Test creating a booking"""
        try:
            # Create test booking data
            tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
            booking_data = {
                "customer_name": "أحمد محمد",
                "customer_phone": "0501234567",
                "customer_email": "ahmed@test.com",
                "customer_address": "شارع الملك فهد، حي النخيل",
                "customer_city": "الرياض",
                "customer_district": "النخيل",
                "service_id": "test-service-id",
                "service_name": "خدمات السباكة",
                "preferred_date": tomorrow,
                "preferred_time": "10:00 صباحاً",
                "problem_description": "تسريب في الحمام يحتاج إصلاح"
            }
            
            response = requests.post(
                f"{self.base_url}/api/bookings",
                json=booking_data,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            success = response.status_code == 200
            
            if success:
                result = response.json()
                expected_keys = ["message", "booking_id"]
                success = all(key in result for key in expected_keys)
                details = f"Booking created successfully: {result}" if success else f"Missing keys in response: {result}"
            else:
                details = f"Status: {response.status_code}, Response: {response.text}"
                
            self.log_test("Create Booking", success, details)
            return success
            
        except Exception as e:
            self.log_test("Create Booking", False, f"Exception: {str(e)}")
            return False

    def test_get_customer_bookings(self, phone="0501234567"):
        """Test getting customer bookings"""
        try:
            response = requests.get(f"{self.base_url}/api/bookings/{phone}", timeout=10)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                success = "bookings" in data and isinstance(data["bookings"], list)
                details = f"Retrieved bookings: {len(data.get('bookings', []))} bookings" if success else "Invalid response structure"
            else:
                details = f"Status: {response.status_code}, Response: {response.text}"
                
            self.log_test("Get Customer Bookings", success, details)
            return success
            
        except Exception as e:
            self.log_test("Get Customer Bookings", False, f"Exception: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all backend API tests"""
        print("🚀 Starting Backend API Tests...")
        print(f"Testing against: {self.base_url}")
        print("=" * 60)
        
        # Test 1: Health Check
        health_ok = self.test_health_check()
        
        # Test 2: Get Services
        services_ok, services = self.test_get_services()
        
        # Test 3: Get Specific Service (if services available)
        if services_ok and services:
            self.test_get_specific_service(services[0]["id"])
        
        # Test 4: Create Booking
        self.test_create_booking()
        
        # Test 5: Get Customer Bookings
        self.test_get_customer_bookings()
        
        # Print Summary
        print("\n" + "=" * 60)
        print(f"📊 TEST SUMMARY")
        print(f"Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed! Backend API is working correctly.")
            return True
        else:
            print("⚠️  Some tests failed. Check the details above.")
            return False

def main():
    tester = BackendAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())