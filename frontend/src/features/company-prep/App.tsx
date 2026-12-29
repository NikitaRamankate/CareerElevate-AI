import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import CompanyProfile from './pages/CompanyProfile';
import MockTestPage from './pages/MockTestPage';
import PracticePage from './pages/PracticePage';
import CompareCompanies from './pages/CompareCompanies';
import CodingPracticeApp from './coding-practice';

function CompanyPrepApp() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Routes>
        <Route path="" element={<HomePage />} />
        <Route path="company/:id" element={<CompanyProfile />} />
        <Route path="mock-test" element={<MockTestPage />} />
        <Route path="practice" element={<PracticePage />} />
        <Route path="practice/:category" element={<PracticePage />} />
        <Route path="compare" element={<CompareCompanies />} />
        <Route path="coding-practice/*" element={<CodingPracticeApp />} />
      </Routes>
    </div>
  );
}

export default CompanyPrepApp;


