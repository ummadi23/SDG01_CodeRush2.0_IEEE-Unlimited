/**
 * Role Selection Screen (Production Mobile UI)
 * Single app with 3 role logins: Resident/Officer/Dispatcher
 */

import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { User, Shield, Headphones, Settings } from 'lucide-react';

export default function NewRoleSelect() {
  const navigate = useNavigate();
  const { setSelectedRole } = useAuthStore();

  const roles = [
    {
      id: 'resident',
      title: 'Resident / Citizen',
      description: 'File complaints, track status, verify resolution',
      icon: User,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      action: () => {
        setSelectedRole('resident');
        navigate('/resident-auth');
      },
      requiresLogin: false,
    },
    {
      id: 'officer',
      title: 'Field Officer',
      description: 'My queue, update status, photo evidence',
      icon: Shield,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      action: () => {
        setSelectedRole('officer');
        navigate('/staff-login');
      },
      requiresLogin: true,
    },
    {
      id: 'dispatcher',
      title: 'Dispatcher',
      description: 'Triage queue, AI review, routing, bulk actions',
      icon: Headphones,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      action: () => {
        setSelectedRole('dispatcher');
        navigate('/staff-login');
      },
      requiresLogin: true,
    },
    {
      id: 'admin',
      title: 'Administrator',
      description: 'Operations overview, workload, SLA and audit history',
      icon: Settings,
      color: 'text-blue-700',
      bgColor: 'bg-blue-50',
      action: () => {
        setSelectedRole('admin');
        navigate('/staff-login');
      },
      requiresLogin: true,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <div className="bg-primary text-white px-4 py-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Settings className="h-8 w-8" />
          <h1 className="text-2xl font-bold">GramSeva</h1>
        </div>
        <p className="text-sm opacity-90">Community Redressal System</p>
      </div>

      {/* Content */}
      <div className="p-4 max-w-md mx-auto mt-8">
        <div className="text-center mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Who are you?
          </h2>
          <p className="text-sm text-gray-600">
            Select your role to continue
          </p>
        </div>

        {/* Role Cards */}
        <div className="space-y-4">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <Card
                key={role.id}
                className="cursor-pointer hover:shadow-lg transition-all duration-200 border-2 hover:border-primary"
                onClick={role.action}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${role.bgColor}`}>
                      <Icon className={`h-6 w-6 ${role.color}`} />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-1 flex items-center justify-between">
                        {role.title}
                        {role.requiresLogin && (
                          <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-normal">
                            Login Required
                          </span>
                        )}
                      </CardTitle>
                      <CardDescription className="text-sm">
                        {role.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-gray-500">
          <p>GramSeva Mobile App v1.0</p>
          <p className="mt-1">Production-ready • Offline-capable • Real-time</p>
        </div>
      </div>
    </div>
  );
}
