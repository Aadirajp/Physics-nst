import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import MissionBriefPage from './pages/MissionBriefPage';
import LibrariesPage from './pages/LibrariesPage';
import DiscretizationPage from './pages/DiscretizationPage';
import ProjectilePage from './pages/ProjectilePage';
import DrillPage from './pages/DrillPage';
import EulerBasicsPage from './pages/lab2/EulerBasicsPage';
import EulerCodePage from './pages/lab2/EulerCodePage';
import JerkPage from './pages/lab2/JerkPage';
import CollisionPage from './pages/lab2/CollisionPage';
import Lab2DrillPage from './pages/lab2/Lab2DrillPage';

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
        {/* Lab 1 Routes */}
        <Route path="/" element={<MissionBriefPage />} />
        <Route path="/libraries" element={<LibrariesPage />} />
        <Route path="/discretization" element={<DiscretizationPage />} />
        <Route path="/projectile" element={<ProjectilePage />} />
        <Route path="/drill" element={<DrillPage />} />

        {/* Lab 2 Routes */}
        <Route path="/lab2" element={<EulerBasicsPage />} />
        <Route path="/lab2/euler-code" element={<EulerCodePage />} />
        <Route path="/lab2/jerk" element={<JerkPage />} />
        <Route path="/lab2/collision" element={<CollisionPage />} />
        <Route path="/lab2/drill" element={<Lab2DrillPage />} />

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
