import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import MissionBriefPage from './pages/MissionBriefPage';
import LibrariesPage from './pages/LibrariesPage';
import DiscretizationPage from './pages/DiscretizationPage';
import ProjectilePage from './pages/ProjectilePage';
import DrillPage from './pages/DrillPage';

function AppRoutes() {
  const location = useLocation();
  const [visitedPaths, setVisitedPaths] = useState(() => new Set(['/']));

  useEffect(() => {
    setVisitedPaths((prev) => {
      if (prev.has(location.pathname)) return prev;
      const next = new Set(prev);
      next.add(location.pathname);
      return next;
    });
  }, [location.pathname]);

  return (
    <Layout visitedPaths={visitedPaths}>
      <Routes>
        <Route path="/" element={<MissionBriefPage />} />
        <Route path="/libraries" element={<LibrariesPage />} />
        <Route path="/discretization" element={<DiscretizationPage />} />
        <Route path="/projectile" element={<ProjectilePage />} />
        <Route path="/drill" element={<DrillPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
