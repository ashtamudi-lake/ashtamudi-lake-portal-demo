import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { GovHeader } from './components/layout/GovHeader';
import { GovFooter } from './components/layout/GovFooter';
import { HomePage } from './pages/HomePage';
import { EmployeeLoginPage } from './pages/EmployeeLoginPage';
import { InfoPortalPage } from './pages/InfoPortalPage';

const RegisterComplaintPage = lazy(() =>
  import('./pages/RegisterComplaintPage').then((m) => ({ default: m.RegisterComplaintPage })),
);
const TrackComplaintPage = lazy(() =>
  import('./pages/TrackComplaintPage').then((m) => ({ default: m.TrackComplaintPage })),
);
const WetlandMapPage = lazy(() =>
  import('./pages/WetlandMapPage').then((m) => ({ default: m.WetlandMapPage })),
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);
const DepartmentPortalPage = lazy(() =>
  import('./pages/DepartmentPortalPage').then((m) => ({ default: m.DepartmentPortalPage })),
);

export function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <HashRouter>
          <div className="min-h-screen flex flex-col bg-[#F4F7F5]">
            <GovHeader />
            <main className="flex-1">
              <Suspense fallback={<progress className="block mx-auto my-12" />}>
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
              </Suspense>
            </main>
            <GovFooter />
          </div>
        </HashRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
