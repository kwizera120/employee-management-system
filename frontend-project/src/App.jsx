import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import api from './api/axios';
import Layout from './components/Layout';
import PrivateRoute from './components/PrivateRoute';
import Dashboard from './pages/Dashboard';
import Departments from './pages/Departments';
import Employees from './pages/Employees';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Reports from './pages/Reports';
import Salaries from './pages/Salaries';
import Help from './pages/Help';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await api.get('/auth/me');
        setIsAuthenticated(response.data.authenticated);
        if (response.data.authenticated) {
          setUser({
            username: response.data.username,
            role: response.data.role
          });
        }
      } catch {
        setIsAuthenticated(false);
      } finally {
        setChecking(false);
      }
    };

    checkAuth();
  }, []);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary text-primary font-black uppercase tracking-[0.4em] text-xs">
        Loading SmartPark EPMS...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Layout isAuthenticated={isAuthenticated} setIsAuthenticated={setIsAuthenticated} user={user}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route
            path="/login"
            element={
              isAuthenticated ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Login setIsAuthenticated={setIsAuthenticated} setUser={setUser} />
              )
            }
          />
          <Route
            path="/register"
            element={
              isAuthenticated ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Register setIsAuthenticated={setIsAuthenticated} setUser={setUser} />
              )
            }
          />
          <Route
            path="/forgot-password"
            element={
              isAuthenticated ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <ForgotPassword />
              )
            }
          />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute isAuthenticated={isAuthenticated}>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/employees"
            element={
              <PrivateRoute isAuthenticated={isAuthenticated}>
                <Employees />
              </PrivateRoute>
            }
          />
          <Route
            path="/departments"
            element={
              <PrivateRoute isAuthenticated={isAuthenticated}>
                <Departments />
              </PrivateRoute>
            }
          />
          <Route
            path="/salaries"
            element={
              <PrivateRoute isAuthenticated={isAuthenticated}>
                <Salaries />
              </PrivateRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <PrivateRoute isAuthenticated={isAuthenticated}>
                <Reports />
              </PrivateRoute>
            }
          />
          <Route
            path="/help"
            element={
              <PrivateRoute isAuthenticated={isAuthenticated}>
                <Help />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/'} replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
