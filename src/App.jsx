import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Dashboard from './pages/Dashboard';
import SignIn from './pages/SignIn';
import SignOut from './pages/SignOut';
import { isAuthenticated } from './services/employeeApi';

function ProtectedRoute({ children }) {
  const location = useLocation();
  if (!isAuthenticated()) {
    return <Navigate to="/signin" state={{ from: location.pathname }} replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="bottom-right"
        containerStyle={{ bottom: 84 }}
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 500,
            padding: '12px 16px',
            boxShadow: '0 10px 15px -3px rgba(19, 27, 46, 0.12)',
          },
          success: {
            style: {
              background: '#82F5C1',
              color: '#003825',
              border: '1px solid #006C4A',
            },
            iconTheme: {
              primary: '#006C4A',
              secondary: '#82F5C1',
            },
          },
          error: {
            style: {
              background: '#FFDAD6',
              color: '#410002',
              border: '1px solid #BA1A1A',
            },
            iconTheme: {
              primary: '#BA1A1A',
              secondary: '#FFDAD6',
            },
          },
        }}
      />
      <Routes>
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signout" element={<SignOut />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
