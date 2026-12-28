import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { GovHeader } from './components/layout/GovHeader';
import { GovFooter } from './components/layout/GovFooter';
import { HomePage } from './pages/HomePage';
import { RegisterComplaintPage } from './pages/RegisterComplaintPage';
import { TrackComplaintPage } from './pages/TrackComplaintPage';
import { WetlandMapPage } from './pages/WetlandMapPage';
import { EmployeeLoginPage } from './pages/EmployeeLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { DepartmentPortalPage } from './pages/DepartmentPortalPage';
import { InfoPortalPage } from './pages/InfoPortalPage';

export function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-[#F4F7F5]">
            <GovHeader />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/register" element={<RegisterComplaintPage />} />
                <Route path="/track" element={<TrackComplaintPage />} />
                <Route path="/track/:trackingNumber" element={<TrackComplaintPage />} />
                <Route path="/map" element={<WetlandMapPage />} />
                <Route path="/login" element={<EmployeeLoginPage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/department" element={<DepartmentPortalPage />} />
                <Route path="/info/:section" element={<InfoPortalPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <GovFooter />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
