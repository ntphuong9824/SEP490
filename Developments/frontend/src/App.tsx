import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ScreeningWizard from './pages/ScreeningWizard';
import ScreeningResult from './pages/ScreeningResult';
import LandingPage from './pages/LandingPage';
import BookingPage from './pages/BookingPage';
import BabyCarePage from './pages/BabyCarePage';
import PatientLayout from './components/layout/PatientLayout';
import PatientDashboard from './pages/PatientDashboard';
import HealthTracking from './pages/HealthTracking';

// Doctor Portal Imports
import DoctorLayout from './components/layout/DoctorLayout';
import DoctorDashboard from './pages/DoctorDashboard';
import DoctorAppointments from './pages/DoctorAppointments';
import DoctorTracking from './pages/DoctorTracking';
import DoctorScreening from './pages/DoctorScreening';

// Manager Portal Imports
import ManagerLayout from './components/layout/ManagerLayout';
import ManagerDashboard from './pages/ManagerDashboard';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        {/* Patient Portal Routes */}
        <Route element={<PatientLayout />}>
          <Route path="/dashboard" element={<PatientDashboard />} />
          <Route path="/tracking" element={<HealthTracking />} />
          <Route path="/screening/wizard" element={<ScreeningWizard />} />
          <Route path="/screening/result/:sessionId" element={<ScreeningResult />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="/booking/:doctorId" element={<BookingPage />} />
          <Route path="/baby-care" element={<BabyCarePage />} />
        </Route>

        {/* Doctor Portal Routes */}
        <Route element={<DoctorLayout />}>
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/appointments" element={<DoctorAppointments />} />
          <Route path="/doctor/tracking" element={<DoctorTracking />} />
          <Route path="/doctor/screening" element={<DoctorScreening />} />
        </Route>

        {/* Manager Portal Routes */}
        <Route element={<ManagerLayout />}>
          <Route path="/manager/dashboard" element={<ManagerDashboard />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
