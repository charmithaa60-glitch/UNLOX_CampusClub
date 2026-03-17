'use client';
import { useAuth } from '@/context/AuthContext';
import TeacherDashboard from '@/components/TeacherDashboard';

export default function TeacherDashboardPage() {
  const { user } = useAuth();
  const profile = { name: user?.email?.split('@')[0] || 'Teacher' };

  return <TeacherDashboard profile={profile} />;
}
