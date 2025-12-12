import requests
import sys
import json
from datetime import datetime

class SweetShopAPITester:
    def __init__(self, base_url="https://candymanage.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.admin_token = None
        self.user_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.created_sweets = []
        self.admin_user_id = None
        self.regular_user_id = None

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

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )
        return success

    def test_register_admin_user(self):
        """Test registering first user (becomes admin)"""
        timestamp = datetime.now().strftime('%H%M%S')
        admin_email = f"admin_{timestamp}@sweetshop.com"
        
        success, response = self.run_test(
            "Register Admin User (First User)",
            "POST",
            "auth/register",
            201,
            data={
                "email": admin_email,
                "password": "AdminPass123!",
                "name": "Admin User"
            }
        )
        
        if success and 'access_token' in response:
            self.admin_token = response['access_token']
            self.admin_user_id = response['user']['id']
            print(f"   Admin registered with email: {admin_email}")
            print(f"   Is admin: {response['user']['is_admin']}")
            return response['user']['is_admin']  # Should be True for first user
        return False

    def test_register_regular_user(self):
        """Test registering second user (regular user)"""
        timestamp = datetime.now().strftime('%H%M%S')
        user_email = f"user_{timestamp}@sweetshop.com"
        
        success, response = self.run_test(
            "Register Regular User",
            "POST",
            "auth/register",
            201,
            data={
                "email": user_email,
                "password": "UserPass123!",
                "name": "Regular User"
            }
        )
        
        if success and 'access_token' in response:
            self.user_token = response['access_token']
            self.regular_user_id = response['user']['id']
            print(f"   User registered with email: {user_email}")
            print(f"   Is admin: {response['user']['is_admin']}")
            return not response['user']['is_admin']  # Should be False for second user
        return False

    def test_login_admin(self):
        """Test admin login"""
        timestamp = datetime.now().strftime('%H%M%S')
        admin_email = f"admin_{timestamp}@sweetshop.com"
        
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data={
                "email": admin_email,
                "password": "AdminPass123!"
            }
        )
        return success

    def test_get_current_user(self):
        """Test getting current user info"""
        success, response = self.run_test(
            "Get Current User (Admin)",
            "GET",
            "auth/me",
            200,
            token=self.admin_token
        )
        
        if success:
            print(f"   User ID: {response.get('id')}")
            print(f"   Is Admin: {response.get('is_admin')}")
        return success

    def test_protected_endpoint_without_token(self):
        """Test accessing protected endpoint without token"""
        success, _ = self.run_test(
            "Protected Endpoint Without Token",
            "GET",
            "auth/me",
            401
        )
        return success

    def test_create_sweet_admin(self):
        """Test creating sweet as admin"""
        sweet_data = {
            "name": "Chocolate Cupcake",
            "category": "Cupcakes",
            "price": 4.99,
            "quantity": 50,
            "description": "Rich chocolate cupcake with vanilla frosting",
            "image_url": "https://example.com/chocolate-cupcake.jpg"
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

    def test_create_sweet_non_admin(self):
        """Test creating sweet as non-admin (should fail)"""
        sweet_data = {
            "name": "Vanilla Cupcake",
            "category": "Cupcakes",
            "price": 3.99,
            "quantity": 30
        }
        
        success, _ = self.run_test(
            "Create Sweet (Non-Admin) - Should Fail",
            "POST",
            "sweets",
            403,
            data=sweet_data,
            token=self.user_token
        )
        return success

    def test_get_all_sweets(self):
        """Test getting all sweets"""
        success, response = self.run_test(
            "Get All Sweets",
            "GET",
            "sweets",
            200,
            token=self.user_token
        )
        
        if success:
            print(f"   Found {len(response)} sweets")
        return success

    def test_search_sweets(self):
        """Test searching sweets"""
        success, response = self.run_test(
            "Search Sweets by Name",
            "GET",
            "sweets/search",
            200,
            token=self.user_token,
            params={"name": "Chocolate"}
        )
        
        if success:
            print(f"   Found {len(response)} sweets matching 'Chocolate'")
        return success

    def test_search_sweets_by_category(self):
        """Test searching sweets by category"""
        success, response = self.run_test(
            "Search Sweets by Category",
            "GET",
            "sweets/search",
            200,
            token=self.user_token,
            params={"category": "Cupcakes"}
        )
        
        if success:
            print(f"   Found {len(response)} sweets in 'Cupcakes' category")
        return success

    def test_search_sweets_by_price_range(self):
        """Test searching sweets by price range"""
        success, response = self.run_test(
            "Search Sweets by Price Range",
            "GET",
            "sweets/search",
            200,
            token=self.user_token,
            params={"min_price": 3.0, "max_price": 5.0}
        )
        
        if success:
            print(f"   Found {len(response)} sweets in $3-$5 range")
        return success

    def test_get_sweet_by_id(self):
        """Test getting sweet by ID"""
        if not self.created_sweets:
            print("   No sweets created to test")
            return False
            
        sweet_id = self.created_sweets[0]
        success, response = self.run_test(
            "Get Sweet by ID",
            "GET",
            f"sweets/{sweet_id}",
            200,
            token=self.user_token
        )
        
        if success:
            print(f"   Sweet name: {response.get('name')}")
        return success

    def test_update_sweet_admin(self):
        """Test updating sweet as admin"""
        if not self.created_sweets:
            print("   No sweets created to test")
            return False
            
        sweet_id = self.created_sweets[0]
        update_data = {
            "price": 5.99,
            "quantity": 45
        }
        
        success, response = self.run_test(
            "Update Sweet (Admin)",
            "PUT",
            f"sweets/{sweet_id}",
            200,
            data=update_data,
            token=self.admin_token
        )
        
        if success:
            print(f"   Updated price: ${response.get('price')}")
        return success

    def test_update_sweet_non_admin(self):
        """Test updating sweet as non-admin (should fail)"""
        if not self.created_sweets:
            print("   No sweets created to test")
            return False
            
        sweet_id = self.created_sweets[0]
        update_data = {"price": 6.99}
        
        success, _ = self.run_test(
            "Update Sweet (Non-Admin) - Should Fail",
            "PUT",
            f"sweets/{sweet_id}",
            403,
            data=update_data,
            token=self.user_token
        )
        return success

    def test_purchase_sweet(self):
        """Test purchasing sweet"""
        if not self.created_sweets:
            print("   No sweets created to test")
            return False
            
        sweet_id = self.created_sweets[0]
        purchase_data = {"quantity": 2}
        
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

    def test_purchase_insufficient_stock(self):
        """Test purchasing more than available stock"""
        if not self.created_sweets:
            print("   No sweets created to test")
            return False
            
        sweet_id = self.created_sweets[0]
        purchase_data = {"quantity": 1000}  # More than available
        
        success, _ = self.run_test(
            "Purchase Insufficient Stock - Should Fail",
            "POST",
            f"sweets/{sweet_id}/purchase",
            400,
            data=purchase_data,
            token=self.user_token
        )
        return success

    def test_restock_sweet_admin(self):
        """Test restocking sweet as admin"""
        if not self.created_sweets:
            print("   No sweets created to test")
            return False
            
        sweet_id = self.created_sweets[0]
        restock_data = {"quantity": 10}
        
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

    def test_restock_sweet_non_admin(self):
        """Test restocking sweet as non-admin (should fail)"""
        if not self.created_sweets:
            print("   No sweets created to test")
            return False
            
        sweet_id = self.created_sweets[0]
        restock_data = {"quantity": 5}
        
        success, _ = self.run_test(
            "Restock Sweet (Non-Admin) - Should Fail",
            "POST",
            f"sweets/{sweet_id}/restock",
            403,
            data=restock_data,
            token=self.user_token
        )
        return success

    def test_delete_sweet_admin(self):
        """Test deleting sweet as admin"""
        if not self.created_sweets:
            print("   No sweets created to test")
            return False
            
        sweet_id = self.created_sweets[0]
        
        success, _ = self.run_test(
            "Delete Sweet (Admin)",
            "DELETE",
            f"sweets/{sweet_id}",
            200,
            token=self.admin_token
        )
        
        if success:
            self.created_sweets.remove(sweet_id)
        return success

    def test_delete_sweet_non_admin(self):
        """Test deleting sweet as non-admin (should fail)"""
        # Create another sweet first
        sweet_data = {
            "name": "Test Sweet for Delete",
            "category": "Test",
            "price": 1.99,
            "quantity": 10
        }
        
        create_success, create_response = self.run_test(
            "Create Sweet for Delete Test",
            "POST",
            "sweets",
            201,
            data=sweet_data,
            token=self.admin_token
        )
        
        if not create_success:
            return False
            
        sweet_id = create_response['id']
        
        success, _ = self.run_test(
            "Delete Sweet (Non-Admin) - Should Fail",
            "DELETE",
            f"sweets/{sweet_id}",
            403,
            token=self.user_token
        )
        
        # Clean up - delete as admin
        if success:
            self.run_test(
                "Cleanup - Delete Sweet",
                "DELETE",
                f"sweets/{sweet_id}",
                200,
                token=self.admin_token
            )
        
        return success

def main():
    print("🍭 Starting Sweet Shop Management API Tests")
    print("=" * 50)
    
    tester = SweetShopAPITester()
    
    # Test sequence
    tests = [
        ("Root Endpoint", tester.test_root_endpoint),
        ("Register Admin User", tester.test_register_admin_user),
        ("Register Regular User", tester.test_register_regular_user),
        ("Get Current User", tester.test_get_current_user),
        ("Protected Endpoint Without Token", tester.test_protected_endpoint_without_token),
        ("Create Sweet (Admin)", tester.test_create_sweet_admin),
        ("Create Sweet (Non-Admin)", tester.test_create_sweet_non_admin),
        ("Get All Sweets", tester.test_get_all_sweets),
        ("Search Sweets by Name", tester.test_search_sweets),
        ("Search Sweets by Category", tester.test_search_sweets_by_category),
        ("Search Sweets by Price Range", tester.test_search_sweets_by_price_range),
        ("Get Sweet by ID", tester.test_get_sweet_by_id),
        ("Update Sweet (Admin)", tester.test_update_sweet_admin),
        ("Update Sweet (Non-Admin)", tester.test_update_sweet_non_admin),
        ("Purchase Sweet", tester.test_purchase_sweet),
        ("Purchase Insufficient Stock", tester.test_purchase_insufficient_stock),
        ("Restock Sweet (Admin)", tester.test_restock_sweet_admin),
        ("Restock Sweet (Non-Admin)", tester.test_restock_sweet_non_admin),
        ("Delete Sweet (Non-Admin)", tester.test_delete_sweet_non_admin),
        ("Delete Sweet (Admin)", tester.test_delete_sweet_admin),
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
    
    # Print results
    print("\n" + "=" * 50)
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