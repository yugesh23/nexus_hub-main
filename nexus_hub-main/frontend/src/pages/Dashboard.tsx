import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User as UserIcon, Calendar, Users, CheckCircle, Clock, XCircle, Plus } from 'lucide-react';
import axios from 'axios';

// Define the User interface to avoid type errors
interface User {
  name: string;
  isApproved: boolean;
  assignment?: {
    projectTitle: string;
    batch: string;
    role: string;
  };
}

// Define the Application interface
interface Application {
  _id: string;
  projectTitle: string;
  status: 'Approved' | 'Pending' | 'Rejected';
}

const Dashboard: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);

  // Fetch user data and their applications from the backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const userRes = await axios.get('/api/auth', {
          headers: { 'x-auth-token': localStorage.getItem('token') }
        });
        setUser(userRes.data);

        const appRes = await axios.get('/api/applications/my-applications', {
          headers: { 'x-auth-token': localStorage.getItem('token') }
        });
        setApplications(appRes.data);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      }
    };
    fetchData();
  }, []);

  // Status badge component for displaying application status
  const StatusBadge: React.FC<{ status: Application['status'] }> = ({ status }) => {
    const config = {
      Approved: { 
        bg: 'bg-green-100', 
        text: 'text-green-800', 
        icon: CheckCircle 
      },
      Pending: { 
        bg: 'bg-yellow-100', 
        text: 'text-yellow-800', 
        icon: Clock 
      },
      Rejected: { 
        bg: 'bg-red-100', 
        text: 'text-red-800', 
        icon: XCircle 
      },
    };
    
    const { bg, text, icon: Icon } = config[status];
    
    return (
      <span className={`inline-flex items-center px-3 py-1 text-sm font-medium rounded-full ${bg} ${text}`}>
        <Icon className="w-4 h-4 mr-1" />
        {status}
      </span>
    );
  };

  // Show a loading state while fetching data
  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-8">
          <div className="flex items-center space-x-3">
            <div className="h-12 w-12 bg-indigo-600 rounded-full flex items-center justify-center">
              <UserIcon className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user.name}</h1>
              <p className="text-gray-600">Here's your project enrollment status</p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Project Assignment Card */}
            {user.isApproved && user.assignment && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-4">
                  <h2 className="text-xl font-semibold text-white flex items-center">
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Your Project Assignment
                  </h2>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <div className="flex items-center text-gray-500">
                        <Calendar className="w-4 h-4 mr-2" />
                        <span className="text-sm font-medium uppercase tracking-wider">Project Title</span>
                      </div>
                      <p className="text-lg font-semibold text-indigo-600">{user.assignment.projectTitle}</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center text-gray-500">
                        <Calendar className="w-4 h-4 mr-2" />
                        <span className="text-sm font-medium uppercase tracking-wider">Batch</span>
                      </div>
                      <p className="text-lg font-semibold text-gray-700">{user.assignment.batch}</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center text-gray-500">
                        <Users className="w-4 h-4 mr-2" />
                        <span className="text-sm font-medium uppercase tracking-wider">Role</span>
                      </div>
                      <p className="text-lg font-semibold text-gray-700">{user.assignment.role}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* My Applications Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold text-gray-800">My Applications</h2>
                  <Link 
                    to="/projects" 
                    className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Browse Projects
                  </Link>
                </div>
              </div>
              <div className="p-6">
                {applications.length > 0 ? (
                  <div className="space-y-4">
                    {applications.map((app) => (
                      <div key={app._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                        <div>
                          <h3 className="font-semibold text-gray-800">{app.projectTitle}</h3>
                          <p className="text-sm text-gray-500 mt-1">Application submitted</p>
                        </div>
                        <StatusBadge status={app.status} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Plus className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-500 mb-4">You haven't applied to any projects yet</p>
                    <Link 
                      to="/projects" 
                      className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      Browse Projects
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Applications</span>
                  <span className="font-semibold text-gray-900">{applications.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Approved</span>
                  <span className="font-semibold text-green-600">
                    {applications.filter(app => app.status === 'Approved').length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Pending</span>
                  <span className="font-semibold text-yellow-600">
                    {applications.filter(app => app.status === 'Pending').length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;