import requests
import sys
import json
from datetime import datetime

class SweetShopExistingAPITester:
    def __init__(self, base_url="https://candymanage.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.admin_token = None
        self.user_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.created_sweets = []

    def run_test(self, name, method, endpoint, expected_status, data=None, token=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = f'Bearer {token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json() if response.content else {}
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Response: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_create_new_admin_user(self):
        """Create a new admin user for testing"""
        timestamp = datetime.now().strftime('%H%M%S%f')
        admin_email = f"testadmin_{timestamp}@sweetshop.com"
        
        # Try to register with is_admin=True explicitly
        success, response = self.run_test(
            "Create New Admin User",
            "POST",
            "auth/register",
            201,
            data={
                "email": admin_email,
                "password": "AdminPass123!",
                "name": "Test Admin User",
                "is_admin": True
            }
        )
        
        if success and 'access_token' in response:
            self.admin_token = response['access_token']
            print(f"   Admin registered with email: {admin_email}")
            print(f"   Is admin: {response['user']['is_admin']}")
            return response['user']['is_admin']
        return False

    def test_create_regular_user(self):
        """Create a regular user for testing"""
        timestamp = datetime.now().strftime('%H%M%S%f')
        user_email = f"testuser_{timestamp}@sweetshop.com"
        
        success, response = self.run_test(
            "Create Regular User",
            "POST",
            "auth/register",
            201,
            data={
                "email": user_email,
                "password": "UserPass123!",
                "name": "Test Regular User"
            }
        )
        
        if success and 'access_token' in response:
            self.user_token = response['access_token']
            print(f"   User registered with email: {user_email}")
            print(f"   Is admin: {response['user']['is_admin']}")
            return True
        return False

    def test_admin_functionality(self):
        """Test admin-only functionality"""
        if not self.admin_token:
            print("   No admin token available")
            return False
            
        # Test creating a sweet
        sweet_data = {
            "name": "Test Admin Sweet",
            "category": "Test",
            "price": 9.99,
            "quantity": 100,
            "description": "Test sweet created by admin"
        }
        
        success, response = self.run_test(
            "Create Sweet (Admin)",
            "POST",
            "sweets",
            201,
            data=sweet_data,
            token=self.admin_token
        )
        
        if success and 'id' in response:
            self.created_sweets.append(response['id'])
            print(f"   Created sweet ID: {response['id']}")
        return success

    def test_user_functionality(self):
        """Test regular user functionality"""
        if not self.user_token:
            print("   No user token available")
            return False
            
        # Test getting sweets
        success, response = self.run_test(
            "Get All Sweets (User)",
            "GET",
            "sweets",
            200,
            token=self.user_token
        )
        
        if success:
            print(f"   Found {len(response)} sweets")
        return success

    def test_user_cannot_create_sweet(self):
        """Test that regular user cannot create sweets"""
        if not self.user_token:
            print("   No user token available")
            return False
            
        sweet_data = {
            "name": "Unauthorized Sweet",
            "category": "Test",
            "price": 1.99,
            "quantity": 10
        }
        
        success, _ = self.run_test(
            "Create Sweet (User) - Should Fail",
            "POST",
            "sweets",
            403,
            data=sweet_data,
            token=self.user_token
        )
        return success

    def test_purchase_functionality(self):
        """Test purchase functionality"""
        if not self.user_token or not self.created_sweets:
            print("   No user token or sweets available")
            return False
            
        sweet_id = self.created_sweets[0]
        purchase_data = {"quantity": 1}
        
        success, response = self.run_test(
            "Purchase Sweet",
            "POST",
            f"sweets/{sweet_id}/purchase",
            200,
            data=purchase_data,
            token=self.user_token
        )
        
        if success:
            print(f"   Remaining quantity: {response.get('quantity')}")
        return success

    def test_restock_functionality(self):
        """Test restock functionality (admin only)"""
        if not self.admin_token or not self.created_sweets:
            print("   No admin token or sweets available")
            return False
            
        sweet_id = self.created_sweets[0]
        restock_data = {"quantity": 5}
        
        success, response = self.run_test(
            "Restock Sweet (Admin)",
            "POST",
            f"sweets/{sweet_id}/restock",
            200,
            data=restock_data,
            token=self.admin_token
        )
        
        if success:
            print(f"   New quantity: {response.get('quantity')}")
        return success

    def test_search_functionality(self):
        """Test search functionality"""
        if not self.user_token:
            print("   No user token available")
            return False
            
        success, response = self.run_test(
            "Search Sweets by Name",
            "GET",
            "sweets/search",
            200,
            token=self.user_token,
            params={"name": "Test"}
        )
        
        if success:
            print(f"   Found {len(response)} sweets matching 'Test'")
        return success

    def cleanup_created_sweets(self):
        """Clean up created sweets"""
        if not self.admin_token:
            return
            
        for sweet_id in self.created_sweets:
            self.run_test(
                f"Cleanup Sweet {sweet_id}",
                "DELETE",
                f"sweets/{sweet_id}",
                200,
                token=self.admin_token
            )

def main():
    print("🍭 Starting Sweet Shop Management API Tests (Existing Database)")
    print("=" * 60)
    
    tester = SweetShopExistingAPITester()
    
    # Test sequence
    tests = [
        ("Create New Admin User", tester.test_create_new_admin_user),
        ("Create Regular User", tester.test_create_regular_user),
        ("Admin Create Sweet", tester.test_admin_functionality),
        ("User Get Sweets", tester.test_user_functionality),
        ("User Cannot Create Sweet", tester.test_user_cannot_create_sweet),
        ("Purchase Sweet", tester.test_purchase_functionality),
        ("Restock Sweet", tester.test_restock_functionality),
        ("Search Functionality", tester.test_search_functionality),
    ]
    
    failed_tests = []
    
    for test_name, test_func in tests:
        try:
            result = test_func()
            if not result:
                failed_tests.append(test_name)
        except Exception as e:
            print(f"❌ {test_name} - Exception: {str(e)}")
            failed_tests.append(test_name)
    
    # Cleanup
    tester.cleanup_created_sweets()
    
    # Print results
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if failed_tests:
        print(f"\n❌ Failed Tests ({len(failed_tests)}):")
        for test in failed_tests:
            print(f"   - {test}")
    else:
        print("\n✅ All tests passed!")
    
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"\n📈 Success Rate: {success_rate:.1f}%")
    
    return 0 if len(failed_tests) == 0 else 1

if __name__ == "__main__":
    sys.exit(main())