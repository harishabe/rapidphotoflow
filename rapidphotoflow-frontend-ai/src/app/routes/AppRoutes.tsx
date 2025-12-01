import { Routes, Route, Navigate } from "react-router-dom";
import Login from "@/features/login/Login";
import Signup from "@/features/login/Signup";
import NotFound from "@/features/error/NotFound";
import { UploadWithGallery } from "@/features/uploads";
import { GalleryPage } from "@/features/gallery";
import { ClassificationPage } from "@/features/classification";
import { AIModifyPage } from "@/features/ai-modify";
import { Dashboard } from "@/features/dashboard";
import { Landing } from "@/features/landing";
import PublicLayout from "@/app/layout/PublicLayout";
import { useAuth } from "@/features/auth/context/AuthContext";

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Landing Page */}
      <Route path="/" element={<Landing />} />
      
      {/* Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      
      {/* Protected Routes with Layout */}
      <Route element={<PublicLayout />}>
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/gallery"
          element={
            <ProtectedRoute>
              <GalleryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/classify"
          element={
            <ProtectedRoute>
              <ClassificationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai-modify"
          element={
            <ProtectedRoute>
              <AIModifyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/upload"
          element={
            <ProtectedRoute>
              <UploadWithGallery />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
