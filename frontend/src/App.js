import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import '@/App.css';

// Import shadcn/ui components
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Demo Users Configuration
const DEMO_USERS = [
  { email: 'manager@demo.com', password: 'password', role: 'manager', name: 'Project Manager' },
  { email: 'client@demo.com', password: 'password', role: 'client', name: 'Client' },
  { email: 'dev@demo.com', password: 'password', role: 'developer', name: 'Developer' },
  { email: 'tester@demo.com', password: 'password', role: 'tester', name: 'Tester' }
];

// Login Component
const LoginPage = ({ onLogin }) => {
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Find user by email
      const user = DEMO_USERS.find(u => u.email.toLowerCase() === loginForm.email.toLowerCase());
      
      if (!user) {
        toast.error('Invalid email address. Please use one of the demo accounts.');
        setIsLoading(false);
        return;
      }

      if (user.password !== loginForm.password) {
        toast.error('Invalid password. Use "password" for all demo accounts.');
        setIsLoading(false);
        return;
      }

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Save user to localStorage
      localStorage.setItem('sdlc_user', JSON.stringify({
        email: user.email,
        role: user.role,
        name: user.name
      }));

      toast.success(`Welcome back, ${user.name}!`);
      onLogin(user.role, user);
    } catch (error) {
      toast.error('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = (demoUser) => {
    setLoginForm({
      email: demoUser.email,
      password: demoUser.password
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-100">
      {/* Hero Section */}
      <div className="relative">
        <div 
          className="h-64 bg-cover bg-center relative"
          style={{
            backgroundImage: 'url("https://images.unsplash.com/photo-1579403124614-197f69d8187b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2Mzl8MHwxfHNlYXJjaHwxfHxzb2Z0d2FyZSUyMGRldmVsb3BtZW50fGVufDB8fHx8MTc1OTQyODg3OXww&ixlib=rb-4.1.0&q=85")'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 to-slate-900/40"></div>
          <div className="relative z-10 flex items-center justify-center h-full">
            <div className="text-center text-white px-6">
              <h1 className="text-4xl lg:text-5xl font-bold mb-2 tracking-tight">SDLC Manager</h1>
              <p className="text-lg text-slate-200">
                Complete Software Development Lifecycle Management Platform
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Login Form */}
      <div className="container mx-auto px-6 py-12">
        <div className="max-w-md mx-auto">
          <Card className="shadow-xl border-0">
            <CardHeader className="text-center pb-6">
              <CardTitle className="text-2xl font-bold text-gray-900">Sign In</CardTitle>
              <CardDescription className="text-gray-600">
                Access your SDLC dashboard
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <Input
                    type="email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    placeholder="Enter your email"
                    required
                    data-testid="email-input"
                    className="w-full"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <Input
                    type="password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    placeholder="Enter your password"
                    required
                    data-testid="password-input"
                    className="w-full"
                  />
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  disabled={isLoading}
                  data-testid="signin-button"
                >
                  {isLoading ? 'Signing In...' : 'Sign In'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Demo Users Section */}
          <Card className="mt-8 shadow-lg border-0">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-lg font-semibold text-gray-900">Demo Users</CardTitle>
              <CardDescription className="text-sm text-gray-600">
                Click on any user to auto-fill login credentials
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-3">
                {DEMO_USERS.map((user) => (
                  <div 
                    key={user.email}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                    onClick={() => handleDemoLogin(user)}
                    data-testid={`demo-user-${user.role}`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-600">{user.email}</p>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500">Click to login</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Info */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              All demo accounts use password: <span className="font-mono bg-gray-100 px-2 py-1 rounded">password</span>
            </p>
          </div>
        </div>
      </div>

      {/* Features Overview */}
      <div className="bg-gray-50 py-12">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl mx-auto mb-3 flex items-center justify-center">
                <span className="text-lg text-white">📋</span>
              </div>
              <h4 className="font-semibold text-gray-900 mb-2 text-sm">Requirements</h4>
              <p className="text-xs text-gray-600">Manage project requirements</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl mx-auto mb-3 flex items-center justify-center">
                <span className="text-lg text-white">⚡</span>
              </div>
              <h4 className="font-semibold text-gray-900 mb-2 text-sm">Development</h4>
              <p className="text-xs text-gray-600">Track development progress</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl mx-auto mb-3 flex items-center justify-center">
                <span className="text-lg text-white">🧪</span>
              </div>
              <h4 className="font-semibold text-gray-900 mb-2 text-sm">Testing</h4>
              <p className="text-xs text-gray-600">Quality assurance workflows</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Dashboard Components
const ClientDashboard = () => {
  const [requirements, setRequirements] = useState([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newRequirement, setNewRequirement] = useState({
    title: '',
    description: '',
    client_name: '',
    priority: 'medium',
    estimated_hours: ''
  });

  useEffect(() => {
    fetchRequirements();
  }, []);

  const fetchRequirements = async () => {
    try {
      const response = await axios.get(`${API}/requirements`);
      setRequirements(response.data);
    } catch (error) {
      toast.error('Failed to fetch requirements');
    }
  };

  const createRequirement = async () => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('sdlc_user') || '{}');
      const payload = {
        ...newRequirement,
        client_name: newRequirement.client_name || savedUser.email || 'Demo User',
        estimated_hours: newRequirement.estimated_hours ? parseInt(newRequirement.estimated_hours) : null
      };
      await axios.post(`${API}/requirements`, payload);
      toast.success('Requirement created successfully');
      setShowCreateDialog(false);
      setNewRequirement({ title: '', description: '', client_name: '', priority: 'medium', estimated_hours: '' });
      fetchRequirements();
    } catch (error) {
      toast.error('Failed to create requirement');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-blue-100 text-blue-800',
      in_development: 'bg-orange-100 text-orange-800',
      completed: 'bg-green-100 text-green-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Client Dashboard</h1>
          <p className="text-gray-600 mt-2">Submit requirements and track project progress</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700" data-testid="create-requirement-btn">
              + New Requirement
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Create New Requirement</DialogTitle>
              <DialogDescription>
                Provide details for your new project requirement
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <Input
                  value={newRequirement.title}
                  onChange={(e) => setNewRequirement({ ...newRequirement, title: e.target.value })}
                  placeholder="Enter requirement title"
                  data-testid="requirement-title-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Client Name</label>
                <Input
                  value={newRequirement.client_name}
                  onChange={(e) => setNewRequirement({ ...newRequirement, client_name: e.target.value })}
                  placeholder="Your name or company"
                  data-testid="client-name-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Priority</label>
                <Select value={newRequirement.priority} onValueChange={(value) => setNewRequirement({ ...newRequirement, priority: value })}>
                  <SelectTrigger data-testid="priority-select">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent className="z-50" sideOffset={4}>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Estimated Hours</label>
                <Input
                  type="number"
                  value={newRequirement.estimated_hours}
                  onChange={(e) => setNewRequirement({ ...newRequirement, estimated_hours: e.target.value })}
                  placeholder="Optional estimated hours"
                  data-testid="estimated-hours-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <Textarea
                  value={newRequirement.description}
                  onChange={(e) => setNewRequirement({ ...newRequirement, description: e.target.value })}
                  placeholder="Detailed description of the requirement"
                  rows={4}
                  data-testid="requirement-description-input"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
              <Button onClick={createRequirement} data-testid="submit-requirement-btn">Create Requirement</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6">
        {requirements.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-4xl mb-4">📋</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Requirements Yet</h3>
              <p className="text-gray-600 mb-4">Start by creating your first project requirement</p>
              <Button onClick={() => setShowCreateDialog(true)} data-testid="first-requirement-btn">
                Create First Requirement
              </Button>
            </CardContent>
          </Card>
        ) : (
          requirements.map((req) => (
            <Card key={req.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl text-gray-900">{req.title}</CardTitle>
                    <CardDescription className="mt-1">Client: {req.client_name}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Badge className={getStatusColor(req.status)}>
                      {req.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                    <Badge variant="outline">
                      {req.priority.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-4">{req.description}</p>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Created: {new Date(req.created_at).toLocaleDateString()}</span>
                  {req.estimated_hours && <span>Est. Hours: {req.estimated_hours}h</span>}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

const ManagerDashboard = () => {
  const [requirements, setRequirements] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [showTaskDialog, setShowTaskDialog] = useState(false);
  const [selectedRequirement, setSelectedRequirement] = useState(null);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    estimated_hours: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [reqRes, taskRes, statsRes] = await Promise.all([
        axios.get(`${API}/requirements`),
        axios.get(`${API}/tasks`),
        axios.get(`${API}/stats`)
      ]);
      setRequirements(reqRes.data);
      setTasks(taskRes.data);
      setStats(statsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    }
  };

  const updateRequirementStatus = async (requirementId, status, assignedManager = null) => {
    try {
      await axios.put(`${API}/requirements/${requirementId}/status?status=${status}${assignedManager ? `&assigned_manager=${assignedManager}` : ''}`);
      toast.success('Requirement status updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update requirement');
    }
  };

  const createTask = async () => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('sdlc_user') || '{}');
      const payload = {
        requirement_id: selectedRequirement.id,
        title: newTask.title,
        description: newTask.description,
        priority: newTask.priority,
        estimated_hours: newTask.estimated_hours ? parseInt(newTask.estimated_hours) : null,
        created_by: savedUser.name || 'Manager'
      };
      await axios.post(`${API}/tasks`, payload);
      toast.success('Task created successfully');
      setShowTaskDialog(false);
      setNewTask({ title: '', description: '', priority: 'medium', estimated_hours: '' });
      fetchData();
    } catch (error) {
      toast.error('Failed to create task');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Manager Dashboard</h1>
        <p className="text-gray-600 mt-2">Review requirements, create tasks, and monitor progress</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Requirements</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total_requirements}</p>
                </div>
                <div className="text-2xl">📋</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Tasks</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total_tasks}</p>
                </div>
                <div className="text-2xl">⚡</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Test Cases</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total_test_cases}</p>
                </div>
                <div className="text-2xl">🧪</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Bugs</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total_bugs}</p>
                </div>
                <div className="text-2xl">🐛</div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="requirements" className="space-y-6">
        <TabsList>
          <TabsTrigger value="requirements">Requirements</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
        </TabsList>

        <TabsContent value="requirements" className="space-y-6">
          <div className="grid gap-6">
            {requirements.map((req) => (
              <Card key={req.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{req.title}</CardTitle>
                      <CardDescription>Client: {req.client_name}</CardDescription>
                    </div>
                    <div className="flex gap-2">
                      {req.status === 'pending' && (
                        <Button 
                          size="sm" 
                          onClick={() => updateRequirementStatus(req.id, 'approved', 'Manager')}
                          data-testid={`approve-requirement-${req.id}`}
                        >
                          Approve
                        </Button>
                      )}
                      {req.status === 'approved' && (
                        <Button 
                          size="sm" 
                          onClick={() => {
                            setSelectedRequirement(req);
                            setShowTaskDialog(true);
                          }}
                          data-testid={`create-task-${req.id}`}
                        >
                          Create Task
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700">{req.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-6">
          <div className="grid gap-6">
            {tasks.map((task) => (
              <Card key={task.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{task.title}</CardTitle>
                      <CardDescription>Priority: {task.priority}</CardDescription>
                    </div>
                    <Badge>
                      {task.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 mb-4">{task.description}</p>
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Developer: {task.assigned_developer || 'Unassigned'}</span>
                    <span>Tester: {task.assigned_tester || 'Unassigned'}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Create Task Dialog */}
      <Dialog open={showTaskDialog} onOpenChange={setShowTaskDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Task</DialogTitle>
            <DialogDescription>
              Create a task for: {selectedRequirement?.title}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Task Title</label>
              <Input
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                placeholder="Enter task title"
                data-testid="task-title-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Priority</label>
              <Select value={newTask.priority} onValueChange={(value) => setNewTask({ ...newTask, priority: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent className="z-50" sideOffset={4}>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Estimated Hours</label>
              <Input
                type="number"
                value={newTask.estimated_hours}
                onChange={(e) => setNewTask({ ...newTask, estimated_hours: e.target.value })}
                placeholder="Estimated hours"
                data-testid="task-estimated-hours-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <Textarea
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                placeholder="Task description and requirements"
                rows={4}
                data-testid="task-description-input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTaskDialog(false)}>Cancel</Button>
            <Button onClick={createTask} data-testid="submit-task-btn">Create Task</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const DeveloperDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [myTasks, setMyTasks] = useState([]);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('sdlc_user') || '{}');
      const [allTasks, assignedTasks] = await Promise.all([
        axios.get(`${API}/tasks`),
        axios.get(`${API}/tasks?assigned_developer=${encodeURIComponent(savedUser.name || 'Developer')}`)
      ]);
      setTasks(allTasks.data);
      setMyTasks(assignedTasks.data);
    } catch (error) {
      toast.error('Failed to fetch tasks');
    }
  };

  const updateTaskStatus = async (taskId, status) => {
    try {
      await axios.put(`${API}/tasks/${taskId}`, { status });
      toast.success('Task status updated');
      fetchTasks();
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const assignToMe = async (taskId) => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('sdlc_user') || '{}');
      await axios.put(`${API}/tasks/${taskId}`, { 
        assigned_developer: savedUser.name || 'Developer', 
        status: 'in_progress' 
      });
      toast.success('Task assigned to you');
      fetchTasks();
    } catch (error) {
      toast.error('Failed to assign task');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Developer Dashboard</h1>
        <p className="text-gray-600 mt-2">Work on assigned tasks and report progress</p>
      </div>

      <Tabs defaultValue="my-tasks" className="space-y-6">
        <TabsList>
          <TabsTrigger value="my-tasks">My Tasks ({myTasks.length})</TabsTrigger>
          <TabsTrigger value="available">Available Tasks ({tasks.filter(t => !t.assigned_developer).length})</TabsTrigger>
        </TabsList>

        <TabsContent value="my-tasks" className="space-y-6">
          {myTasks.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <div className="text-4xl mb-4">💻</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Assigned Tasks</h3>
                <p className="text-gray-600">Check available tasks to start working</p>
              </CardContent>
            </Card>
          ) : (
            myTasks.map((task) => (
              <Card key={task.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{task.title}</CardTitle>
                      <CardDescription>Priority: {task.priority}</CardDescription>
                    </div>
                    <div className="flex gap-2">
                      {task.status === 'in_progress' && (
                        <Button 
                          size="sm" 
                          onClick={() => updateTaskStatus(task.id, 'under_review')}
                          data-testid={`complete-task-${task.id}`}
                        >
                          Mark for Review
                        </Button>
                      )}
                      <Badge>{task.status.replace('_', ' ').toUpperCase()}</Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700">{task.description}</p>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="available" className="space-y-6">
          {tasks.filter(t => !t.assigned_developer).map((task) => (
            <Card key={task.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{task.title}</CardTitle>
                    <CardDescription>Priority: {task.priority}</CardDescription>
                  </div>
                  <Button 
                    size="sm" 
                    onClick={() => assignToMe(task.id)}
                    data-testid={`assign-task-${task.id}`}
                  >
                    Assign to Me
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700">{task.description}</p>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
};

const TesterDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [testCases, setTestCases] = useState([]);
  const [bugs, setBugs] = useState([]);
  const [showTestDialog, setShowTestDialog] = useState(false);
  const [showBugDialog, setShowBugDialog] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [newTestCase, setNewTestCase] = useState({
    title: '',
    description: '',
    steps: [''],
    expected_result: ''
  });
  const [newBug, setNewBug] = useState({
    title: '',
    description: '',
    severity: 'medium'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [taskRes, testRes, bugRes] = await Promise.all([
        axios.get(`${API}/tasks?status=under_review`),
        axios.get(`${API}/test-cases`),
        axios.get(`${API}/bugs`)
      ]);
      setTasks(taskRes.data);
      setTestCases(testRes.data);
      setBugs(bugRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    }
  };

  const createTestCase = async () => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('sdlc_user') || '{}');
      const payload = {
        task_id: selectedTask.id,
        title: newTestCase.title,
        description: newTestCase.description,
        steps: newTestCase.steps.filter(step => step.trim() !== ''),
        expected_result: newTestCase.expected_result,
        created_by: savedUser.name || 'Tester'
      };
      await axios.post(`${API}/test-cases`, payload);
      toast.success('Test case created successfully');
      setShowTestDialog(false);
      setNewTestCase({ title: '', description: '', steps: [''], expected_result: '' });
      fetchData();
    } catch (error) {
      toast.error('Failed to create test case');
    }
  };

  const executeTestCase = async (testCaseId, status, actualResult) => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('sdlc_user') || '{}');
      await axios.put(`${API}/test-cases/${testCaseId}`, {
        status,
        actual_result: actualResult,
        executed_by: savedUser.name || 'Tester'
      });
      toast.success('Test case updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update test case');
    }
  };

  const createBug = async () => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('sdlc_user') || '{}');
      const payload = {
        task_id: selectedTask.id,
        title: newBug.title,
        description: newBug.description,
        severity: newBug.severity,
        reported_by: savedUser.name || 'Tester'
      };
      await axios.post(`${API}/bugs`, payload);
      toast.success('Bug reported successfully');
      setShowBugDialog(false);
      setNewBug({ title: '', description: '', severity: 'medium' });
      fetchData();
    } catch (error) {
      toast.error('Failed to report bug');
    }
  };

  const addTestStep = () => {
    setNewTestCase({ ...newTestCase, steps: [...newTestCase.steps, ''] });
  };

  const updateTestStep = (index, value) => {
    const updatedSteps = [...newTestCase.steps];
    updatedSteps[index] = value;
    setNewTestCase({ ...newTestCase, steps: updatedSteps });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Tester Dashboard</h1>
        <p className="text-gray-600 mt-2">Create test cases, execute tests, and report bugs</p>
      </div>

      <Tabs defaultValue="tasks" className="space-y-6">
        <TabsList>
          <TabsTrigger value="tasks">Tasks for Testing ({tasks.length})</TabsTrigger>
          <TabsTrigger value="test-cases">Test Cases ({testCases.length})</TabsTrigger>
          <TabsTrigger value="bugs">Bugs ({bugs.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="space-y-6">
          {tasks.map((task) => (
            <Card key={task.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{task.title}</CardTitle>
                    <CardDescription>Priority: {task.priority}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      onClick={() => {
                        setSelectedTask(task);
                        setShowTestDialog(true);
                      }}
                      data-testid={`create-test-case-${task.id}`}
                    >
                      Create Test Case
                    </Button>
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => {
                        setSelectedTask(task);
                        setShowBugDialog(true);
                      }}
                      data-testid={`report-bug-${task.id}`}
                    >
                      Report Bug
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700">{task.description}</p>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="test-cases" className="space-y-6">
          {testCases.map((testCase) => (
            <Card key={testCase.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{testCase.title}</CardTitle>
                    <CardDescription>{testCase.description}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    {testCase.status === 'draft' && (
                      <>
                        <Button 
                          size="sm" 
                          onClick={() => executeTestCase(testCase.id, 'passed', 'Test passed as expected')}
                          data-testid={`pass-test-${testCase.id}`}
                        >
                          Pass
                        </Button>
                        <Button 
                          size="sm" 
                          variant="destructive"
                          onClick={() => executeTestCase(testCase.id, 'failed', 'Test failed - see bug report')}
                          data-testid={`fail-test-${testCase.id}`}
                        >
                          Fail
                        </Button>
                      </>
                    )}
                    <Badge>{testCase.status.toUpperCase()}</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <strong>Steps:</strong>
                  <ol className="list-decimal list-inside space-y-1">
                    {testCase.steps.map((step, index) => (
                      <li key={index} className="text-gray-700">{step}</li>
                    ))}
                  </ol>
                  <div><strong>Expected Result:</strong> {testCase.expected_result}</div>
                  {testCase.actual_result && (
                    <div><strong>Actual Result:</strong> {testCase.actual_result}</div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="bugs" className="space-y-6">
          {bugs.map((bug) => (
            <Card key={bug.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{bug.title}</CardTitle>
                    <CardDescription>Severity: {bug.severity}</CardDescription>
                  </div>
                  <Badge variant={bug.status === 'open' ? 'destructive' : 'default'}>
                    {bug.status.toUpperCase()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700">{bug.description}</p>
                <div className="text-sm text-gray-500 mt-2">
                  Reported by: {bug.reported_by} • {new Date(bug.created_at).toLocaleDateString()}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>

      {/* Create Test Case Dialog */}
      <Dialog open={showTestDialog} onOpenChange={setShowTestDialog}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Test Case</DialogTitle>
            <DialogDescription>
              Create a test case for: {selectedTask?.title}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Test Case Title</label>
              <Input
                value={newTestCase.title}
                onChange={(e) => setNewTestCase({ ...newTestCase, title: e.target.value })}
                placeholder="Enter test case title"
                data-testid="test-case-title-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <Textarea
                value={newTestCase.description}
                onChange={(e) => setNewTestCase({ ...newTestCase, description: e.target.value })}
                placeholder="Test case description"
                rows={3}
                data-testid="test-case-description-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Test Steps</label>
              {newTestCase.steps.map((step, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <Input
                    value={step}
                    onChange={(e) => updateTestStep(index, e.target.value)}
                    placeholder={`Step ${index + 1}`}
                    data-testid={`test-step-${index}`}
                  />
                </div>
              ))}
              <Button 
                type="button" 
                variant="outline" 
                size="sm" 
                onClick={addTestStep}
                data-testid="add-test-step-btn"
              >
                Add Step
              </Button>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Expected Result</label>
              <Textarea
                value={newTestCase.expected_result}
                onChange={(e) => setNewTestCase({ ...newTestCase, expected_result: e.target.value })}
                placeholder="What should happen when the test passes"
                rows={3}
                data-testid="expected-result-input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTestDialog(false)}>Cancel</Button>
            <Button onClick={createTestCase} data-testid="submit-test-case-btn">Create Test Case</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Report Bug Dialog */}
      <Dialog open={showBugDialog} onOpenChange={setShowBugDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report Bug</DialogTitle>
            <DialogDescription>
              Report a bug for: {selectedTask?.title}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Bug Title</label>
              <Input
                value={newBug.title}
                onChange={(e) => setNewBug({ ...newBug, title: e.target.value })}
                placeholder="Brief description of the bug"
                data-testid="bug-title-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Severity</label>
              <Select value={newBug.severity} onValueChange={(value) => setNewBug({ ...newBug, severity: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select severity" />
                </SelectTrigger>
                <SelectContent className="z-50" sideOffset={4}>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Bug Description</label>
              <Textarea
                value={newBug.description}
                onChange={(e) => setNewBug({ ...newBug, description: e.target.value })}
                placeholder="Detailed description of the bug, steps to reproduce, etc."
                rows={5}
                data-testid="bug-description-input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBugDialog(false)}>Cancel</Button>
            <Button onClick={createBug} data-testid="submit-bug-btn">Report Bug</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Main App Component
function App() {
  const [selectedRole, setSelectedRole] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on app load
  useEffect(() => {
    const savedUser = localStorage.getItem('sdlc_user');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setCurrentUser(userData);
        setSelectedRole(userData.role);
      } catch (error) {
        localStorage.removeItem('sdlc_user');
      }
    }
    setIsLoading(false);
  }, []);

  const handleLogin = (role, userData) => {
    setSelectedRole(role);
    setCurrentUser(userData);
  };

  const handleLogout = () => {
    setSelectedRole(null);
    setCurrentUser(null);
    localStorage.removeItem('sdlc_user');
    toast.success('Logged out successfully');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading SDLC Manager...</p>
        </div>
      </div>
    );
  }

  const renderDashboard = () => {
    switch (selectedRole) {
      case 'client':
        return <ClientDashboard />;
      case 'manager':
        return <ManagerDashboard />;
      case 'developer':
        return <DeveloperDashboard />;
      case 'tester':
        return <TesterDashboard />;
      default:
        return null;
    }
  };

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route 
            path="/" 
            element={
              selectedRole ? (
                <div>
                  {/* Top Navigation */}
                  <div className="bg-white border-b border-gray-200 px-6 py-4">
                    <div className="flex justify-between items-center max-w-7xl mx-auto">
                      <div className="flex items-center gap-4">
                        <h1 className="text-xl font-bold text-gray-900">SDLC Manager</h1>
                        <Badge variant="outline" className="capitalize">
                          {currentUser?.name || selectedRole} Dashboard
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-gray-600">
                          {currentUser?.email}
                        </span>
                        <Button 
                          variant="outline" 
                          onClick={handleLogout}
                          data-testid="logout-btn"
                        >
                          Logout
                        </Button>
                      </div>
                    </div>
                  </div>
                  {renderDashboard()}
                </div>
              ) : (
                <LoginPage onLogin={handleLogin} />
              )
            } 
          />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
