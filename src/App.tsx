import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { VaultProvider } from './context/VaultContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminRoute } from './components/AdminRoute';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { MyFilesPage } from './pages/MyFilesPage';
import { MyFoldersPage } from './pages/MyFoldersPage';
import { CategoryFilesPage } from './pages/CategoryFilesPage';
import { StoragePage } from './pages/StoragePage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminPage } from './pages/AdminPage';

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <VaultProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <Layout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<DashboardPage />} />
                  <Route path="files" element={<MyFilesPage />} />
                  <Route path="folders" element={<MyFoldersPage />} />
                  <Route path="recent" element={<CategoryFilesPage mode="recent" />} />
                  <Route path="starred" element={<CategoryFilesPage mode="starred" />} />
                  <Route path="documents" element={<CategoryFilesPage mode="documents" />} />
                  <Route path="images" element={<CategoryFilesPage mode="images" />} />
                  <Route path="videos" element={<CategoryFilesPage mode="videos" />} />
                  <Route path="audio" element={<CategoryFilesPage mode="audio" />} />
                  <Route path="archives" element={<CategoryFilesPage mode="archives" />} />
                  <Route path="trash" element={<CategoryFilesPage mode="trash" />} />
                  <Route path="storage" element={<StoragePage />} />
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  <Route
                    path="admin"
                    element={
                      <AdminRoute>
                        <AdminPage />
                      </AdminRoute>
                    }
                  />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </VaultProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
