import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import PdfTranslator from "../pages/PdfTranslator";
import Login from "../pages/Login";
import Register from "../pages/Register";
import ProtectedRoute from "../components/ProtectedRoute";

const AllRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>

        {/* PDF Translator - login required */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <PdfTranslator />
            </ProtectedRoute>
          }
        />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

      </Routes>
    </BrowserRouter>
  );
};

export default AllRoutes;