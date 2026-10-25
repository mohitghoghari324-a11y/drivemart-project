import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const role = localStorage.getItem('role');

  useEffect(() => {
    // Jo role 'admin' na hoy, to turant home page par mokli do
    if (role !== 'admin') {
      navigate('/', { replace: true });
    }
  }, [role, navigate]);

  if (role !== 'admin') {
    return null; // Render j nahi thava de
  }

  return (
    <div>
      {/* Tamaru aakhu admin dashboard nu UI ahiya hase */}
      <h1>Drivemart Admin Panel</h1>
    </div>
  );
}