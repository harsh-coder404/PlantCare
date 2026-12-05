import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PlantCareProvider } from './hooks/usePlantCare';
import { AppLayout } from './layouts/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { MyPlantsPage } from './pages/MyPlantsPage';
import { PlantDetailsPage } from './pages/PlantDetailsPage';
import { DiseaseDetectionPage } from './pages/DiseaseDetectionPage';
import { PredictionResultPage } from './pages/PredictionResultPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

export default function App() {
  return (
    <PlantCareProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/plants" element={<MyPlantsPage />} />
            <Route path="/plants/:id" element={<PlantDetailsPage />} />
            <Route path="/detect" element={<DiseaseDetectionPage />} />
            <Route path="/result" element={<PredictionResultPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </PlantCareProvider>
  );
}
