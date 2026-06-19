
import { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/store/auth';

export default function ProtectedRoute() {
  const { token, hydrate } = useAuth();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }
  return <Outlet />;
}
