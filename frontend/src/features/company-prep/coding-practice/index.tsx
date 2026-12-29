import React from 'react';
import { Routes, Route } from 'react-router-dom';
import ProblemsList from './ProblemsList';
import ProblemPage from './ProblemPage';

function CodingPracticeApp() {
  return (
    <Routes>
      <Route path="" element={<ProblemsList />} />
      <Route path="problem/:id" element={<ProblemPage />} />
    </Routes>
  );
}

export default CodingPracticeApp;
