from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Enums for better type safety
class UserRole(str, Enum):
    CLIENT = "client"
    MANAGER = "manager"
    DEVELOPER = "developer"
    TESTER = "tester"

class RequirementStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    IN_DEVELOPMENT = "in_development"
    COMPLETED = "completed"

class TaskStatus(str, Enum):
    TODO = "todo"
    IN_PROGRESS = "in_progress"
    UNDER_REVIEW = "under_review"
    DONE = "done"
    BLOCKED = "blocked"

class TaskPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class TestStatus(str, Enum):
    DRAFT = "draft"
    READY = "ready"
    PASSED = "passed"
    FAILED = "failed"
    BLOCKED = "blocked"

# Data Models
class Requirement(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    client_name: str
    priority: TaskPriority
    status: RequirementStatus = RequirementStatus.PENDING
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    estimated_hours: Optional[int] = None
    assigned_manager: Optional[str] = None

class RequirementCreate(BaseModel):
    title: str
    description: str
    client_name: str
    priority: TaskPriority
    estimated_hours: Optional[int] = None

class Task(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    requirement_id: str
    title: str
    description: str
    assigned_developer: Optional[str] = None
    assigned_tester: Optional[str] = None
    status: TaskStatus = TaskStatus.TODO
    priority: TaskPriority
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    estimated_hours: Optional[int] = None
    actual_hours: Optional[int] = None
    created_by: str

class TaskCreate(BaseModel):
    requirement_id: str
    title: str
    description: str
    priority: TaskPriority
    estimated_hours: Optional[int] = None
    created_by: str

class TaskUpdate(BaseModel):
    status: Optional[TaskStatus] = None
    assigned_developer: Optional[str] = None
    assigned_tester: Optional[str] = None
    actual_hours: Optional[int] = None

class TestCase(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    task_id: str
    title: str
    description: str
    steps: List[str]
    expected_result: str
    actual_result: Optional[str] = None
    status: TestStatus = TestStatus.DRAFT
    created_by: str
    executed_by: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    executed_at: Optional[str] = None

class TestCaseCreate(BaseModel):
    task_id: str
    title: str
    description: str
    steps: List[str]
    expected_result: str
    created_by: str

class TestCaseUpdate(BaseModel):
    actual_result: Optional[str] = None
    status: Optional[TestStatus] = None
    executed_by: Optional[str] = None

class Bug(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    task_id: str
    test_case_id: Optional[str] = None
    title: str
    description: str
    severity: TaskPriority
    status: Literal["open", "in_progress", "resolved", "closed"] = "open"
    reported_by: str
    assigned_to: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    resolved_at: Optional[str] = None

class BugCreate(BaseModel):
    task_id: str
    test_case_id: Optional[str] = None
    title: str
    description: str
    severity: TaskPriority
    reported_by: str

class ProjectStats(BaseModel):
    total_requirements: int
    total_tasks: int
    total_test_cases: int
    total_bugs: int
    requirements_by_status: dict
    tasks_by_status: dict
    bugs_by_status: dict

# Helper functions
def prepare_for_mongo(data):
    if isinstance(data, dict):
        return {k: (v.isoformat() if hasattr(v, 'isoformat') else v) for k, v in data.items()}
    return data

# API Routes
@api_router.get("/")
async def root():
    return {"message": "SDLC Management API"}

# Requirements endpoints
@api_router.post("/requirements", response_model=Requirement)
async def create_requirement(requirement: RequirementCreate):
    req_dict = requirement.dict()
    req_obj = Requirement(**req_dict)
    req_data = prepare_for_mongo(req_obj.dict())
    await db.requirements.insert_one(req_data)
    return req_obj

@api_router.get("/requirements", response_model=List[Requirement])
async def get_requirements(status: Optional[RequirementStatus] = None):
    query = {}
    if status:
        query["status"] = status
    requirements = await db.requirements.find(query).to_list(1000)
    return [Requirement(**req) for req in requirements]

@api_router.get("/requirements/{requirement_id}", response_model=Requirement)
async def get_requirement(requirement_id: str):
    requirement = await db.requirements.find_one({"id": requirement_id})
    if not requirement:
        raise HTTPException(status_code=404, detail="Requirement not found")
    return Requirement(**requirement)

@api_router.put("/requirements/{requirement_id}/status")
async def update_requirement_status(requirement_id: str, status: RequirementStatus, assigned_manager: Optional[str] = None):
    update_data = {"status": status, "updated_at": datetime.now(timezone.utc).isoformat()}
    if assigned_manager:
        update_data["assigned_manager"] = assigned_manager
    
    result = await db.requirements.update_one(
        {"id": requirement_id},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Requirement not found")
    return {"message": "Requirement updated successfully"}

# Tasks endpoints
@api_router.post("/tasks", response_model=Task)
async def create_task(task: TaskCreate):
    task_dict = task.dict()
    task_obj = Task(**task_dict)
    task_data = prepare_for_mongo(task_obj.dict())
    await db.tasks.insert_one(task_data)
    return task_obj

@api_router.get("/tasks", response_model=List[Task])
async def get_tasks(
    status: Optional[TaskStatus] = None,
    assigned_developer: Optional[str] = None,
    assigned_tester: Optional[str] = None,
    requirement_id: Optional[str] = None
):
    query = {}
    if status:
        query["status"] = status
    if assigned_developer:
        query["assigned_developer"] = assigned_developer
    if assigned_tester:
        query["assigned_tester"] = assigned_tester
    if requirement_id:
        query["requirement_id"] = requirement_id
        
    tasks = await db.tasks.find(query).to_list(1000)
    return [Task(**task) for task in tasks]

@api_router.put("/tasks/{task_id}")
async def update_task(task_id: str, task_update: TaskUpdate):
    update_data = task_update.dict(exclude_none=True)
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.tasks.update_one(
        {"id": task_id},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task updated successfully"}

# Test Cases endpoints
@api_router.post("/test-cases", response_model=TestCase)
async def create_test_case(test_case: TestCaseCreate):
    tc_dict = test_case.dict()
    tc_obj = TestCase(**tc_dict)
    tc_data = prepare_for_mongo(tc_obj.dict())
    await db.test_cases.insert_one(tc_data)
    return tc_obj

@api_router.get("/test-cases", response_model=List[TestCase])
async def get_test_cases(task_id: Optional[str] = None, status: Optional[TestStatus] = None):
    query = {}
    if task_id:
        query["task_id"] = task_id
    if status:
        query["status"] = status
        
    test_cases = await db.test_cases.find(query).to_list(1000)
    return [TestCase(**tc) for tc in test_cases]

@api_router.put("/test-cases/{test_case_id}")
async def update_test_case(test_case_id: str, test_update: TestCaseUpdate):
    update_data = test_update.dict(exclude_none=True)
    if test_update.status and test_update.status in [TestStatus.PASSED, TestStatus.FAILED]:
        update_data["executed_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.test_cases.update_one(
        {"id": test_case_id},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Test case not found")
    return {"message": "Test case updated successfully"}

# Bugs endpoints
@api_router.post("/bugs", response_model=Bug)
async def create_bug(bug: BugCreate):
    bug_dict = bug.dict()
    bug_obj = Bug(**bug_dict)
    bug_data = prepare_for_mongo(bug_obj.dict())
    await db.bugs.insert_one(bug_data)
    return bug_obj

@api_router.get("/bugs", response_model=List[Bug])
async def get_bugs(
    task_id: Optional[str] = None,
    status: Optional[str] = None,
    assigned_to: Optional[str] = None
):
    query = {}
    if task_id:
        query["task_id"] = task_id
    if status:
        query["status"] = status
    if assigned_to:
        query["assigned_to"] = assigned_to
        
    bugs = await db.bugs.find(query).to_list(1000)
    return [Bug(**bug) for bug in bugs]

@api_router.put("/bugs/{bug_id}/status")
async def update_bug_status(bug_id: str, status: str, assigned_to: Optional[str] = None):
    update_data = {"status": status}
    if assigned_to:
        update_data["assigned_to"] = assigned_to
    if status == "resolved":
        update_data["resolved_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.bugs.update_one(
        {"id": bug_id},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Bug not found")
    return {"message": "Bug updated successfully"}

# Dashboard/Stats endpoint
@api_router.get("/stats", response_model=ProjectStats)
async def get_project_stats():
    # Get counts
    total_requirements = await db.requirements.count_documents({})
    total_tasks = await db.tasks.count_documents({})
    total_test_cases = await db.test_cases.count_documents({})
    total_bugs = await db.bugs.count_documents({})
    
    # Get status breakdowns
    req_pipeline = [{"$group": {"_id": "$status", "count": {"$sum": 1}}}]
    req_stats = await db.requirements.aggregate(req_pipeline).to_list(100)
    requirements_by_status = {stat["_id"]: stat["count"] for stat in req_stats}
    
    task_pipeline = [{"$group": {"_id": "$status", "count": {"$sum": 1}}}]
    task_stats = await db.tasks.aggregate(task_pipeline).to_list(100)
    tasks_by_status = {stat["_id"]: stat["count"] for stat in task_stats}
    
    bug_pipeline = [{"$group": {"_id": "$status", "count": {"$sum": 1}}}]
    bug_stats = await db.bugs.aggregate(bug_pipeline).to_list(100)
    bugs_by_status = {stat["_id"]: stat["count"] for stat in bug_stats}
    
    return ProjectStats(
        total_requirements=total_requirements,
        total_tasks=total_tasks,
        total_test_cases=total_test_cases,
        total_bugs=total_bugs,
        requirements_by_status=requirements_by_status,
        tasks_by_status=tasks_by_status,
        bugs_by_status=bugs_by_status
    )

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
