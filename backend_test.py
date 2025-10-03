import requests
import sys
import json
from datetime import datetime

class SDLCAPITester:
    def __init__(self, base_url="https://devjourney-19.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        self.created_ids = {
            'requirements': [],
            'tasks': [],
            'test_cases': [],
            'bugs': []
        }

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            'test': name,
            'success': success,
            'details': details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            
            success = response.status_code == expected_status
            
            if success:
                try:
                    response_data = response.json()
                    self.log_test(name, True, f"Status: {response.status_code}")
                    return True, response_data
                except:
                    self.log_test(name, True, f"Status: {response.status_code} (No JSON response)")
                    return True, {}
            else:
                try:
                    error_detail = response.json()
                except:
                    error_detail = response.text
                self.log_test(name, False, f"Expected {expected_status}, got {response.status_code}. Response: {error_detail}")
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Request failed: {str(e)}")
            return False, {}

    def test_api_root(self):
        """Test API root endpoint"""
        success, response = self.run_test(
            "API Root",
            "GET",
            "",
            200
        )
        return success

    def test_create_requirement(self):
        """Test creating a requirement"""
        requirement_data = {
            "title": "Test User Authentication System",
            "description": "Implement secure user login and registration functionality",
            "client_name": "Test Client Corp",
            "priority": "high",
            "estimated_hours": 40
        }
        
        success, response = self.run_test(
            "Create Requirement",
            "POST",
            "requirements",
            200,
            data=requirement_data
        )
        
        if success and 'id' in response:
            self.created_ids['requirements'].append(response['id'])
            return True, response['id']
        return False, None

    def test_get_requirements(self):
        """Test getting all requirements"""
        success, response = self.run_test(
            "Get All Requirements",
            "GET",
            "requirements",
            200
        )
        return success

    def test_get_requirement_by_id(self, requirement_id):
        """Test getting a specific requirement"""
        success, response = self.run_test(
            "Get Requirement by ID",
            "GET",
            f"requirements/{requirement_id}",
            200
        )
        return success

    def test_update_requirement_status(self, requirement_id):
        """Test updating requirement status"""
        success, response = self.run_test(
            "Update Requirement Status",
            "PUT",
            f"requirements/{requirement_id}/status?status=approved&assigned_manager=Manager",
            200
        )
        return success

    def test_create_task(self, requirement_id):
        """Test creating a task"""
        task_data = {
            "requirement_id": requirement_id,
            "title": "Implement Login API",
            "description": "Create FastAPI endpoints for user authentication",
            "priority": "high",
            "estimated_hours": 20,
            "created_by": "Manager"
        }
        
        success, response = self.run_test(
            "Create Task",
            "POST",
            "tasks",
            200,
            data=task_data
        )
        
        if success and 'id' in response:
            self.created_ids['tasks'].append(response['id'])
            return True, response['id']
        return False, None

    def test_get_tasks(self):
        """Test getting all tasks"""
        success, response = self.run_test(
            "Get All Tasks",
            "GET",
            "tasks",
            200
        )
        return success

    def test_update_task(self, task_id):
        """Test updating a task"""
        update_data = {
            "status": "in_progress",
            "assigned_developer": "Developer"
        }
        
        success, response = self.run_test(
            "Update Task",
            "PUT",
            f"tasks/{task_id}",
            200,
            data=update_data
        )
        return success

    def test_create_test_case(self, task_id):
        """Test creating a test case"""
        test_case_data = {
            "task_id": task_id,
            "title": "Test Login Functionality",
            "description": "Verify user can login with valid credentials",
            "steps": [
                "Navigate to login page",
                "Enter valid username and password",
                "Click login button"
            ],
            "expected_result": "User should be logged in successfully",
            "created_by": "Tester"
        }
        
        success, response = self.run_test(
            "Create Test Case",
            "POST",
            "test-cases",
            200,
            data=test_case_data
        )
        
        if success and 'id' in response:
            self.created_ids['test_cases'].append(response['id'])
            return True, response['id']
        return False, None

    def test_get_test_cases(self):
        """Test getting all test cases"""
        success, response = self.run_test(
            "Get All Test Cases",
            "GET",
            "test-cases",
            200
        )
        return success

    def test_update_test_case(self, test_case_id):
        """Test updating a test case"""
        update_data = {
            "status": "passed",
            "actual_result": "Login functionality works as expected",
            "executed_by": "Tester"
        }
        
        success, response = self.run_test(
            "Update Test Case",
            "PUT",
            f"test-cases/{test_case_id}",
            200,
            data=update_data
        )
        return success

    def test_create_bug(self, task_id):
        """Test creating a bug"""
        bug_data = {
            "task_id": task_id,
            "title": "Login button not responsive",
            "description": "Login button does not respond to clicks on mobile devices",
            "severity": "medium",
            "reported_by": "Tester"
        }
        
        success, response = self.run_test(
            "Create Bug",
            "POST",
            "bugs",
            200,
            data=bug_data
        )
        
        if success and 'id' in response:
            self.created_ids['bugs'].append(response['id'])
            return True, response['id']
        return False, None

    def test_get_bugs(self):
        """Test getting all bugs"""
        success, response = self.run_test(
            "Get All Bugs",
            "GET",
            "bugs",
            200
        )
        return success

    def test_get_stats(self):
        """Test getting project statistics"""
        success, response = self.run_test(
            "Get Project Stats",
            "GET",
            "stats",
            200
        )
        return success

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting SDLC API Tests...")
        print(f"Testing against: {self.api_url}")
        print("=" * 50)

        # Test API root
        self.test_api_root()

        # Test Requirements workflow
        print("\n📋 Testing Requirements...")
        req_success, requirement_id = self.test_create_requirement()
        self.test_get_requirements()
        
        if requirement_id:
            self.test_get_requirement_by_id(requirement_id)
            self.test_update_requirement_status(requirement_id)

        # Test Tasks workflow
        print("\n⚡ Testing Tasks...")
        task_success, task_id = False, None
        if requirement_id:
            task_success, task_id = self.test_create_task(requirement_id)
        
        self.test_get_tasks()
        
        if task_id:
            self.test_update_task(task_id)

        # Test Test Cases workflow
        print("\n🧪 Testing Test Cases...")
        test_case_success, test_case_id = False, None
        if task_id:
            test_case_success, test_case_id = self.test_create_test_case(task_id)
        
        self.test_get_test_cases()
        
        if test_case_id:
            self.test_update_test_case(test_case_id)

        # Test Bugs workflow
        print("\n🐛 Testing Bugs...")
        bug_success, bug_id = False, None
        if task_id:
            bug_success, bug_id = self.test_create_bug(task_id)
        
        self.test_get_bugs()

        # Test Stats
        print("\n📊 Testing Stats...")
        self.test_get_stats()

        # Print final results
        print("\n" + "=" * 50)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("❌ Some tests failed!")
            print("\nFailed tests:")
            for result in self.test_results:
                if not result['success']:
                    print(f"  - {result['test']}: {result['details']}")
            return 1

def main():
    tester = SDLCAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())