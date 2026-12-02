import { Routes, Route } from 'react-router-dom';
import PublicLayout from '@/components/public/PublicLayout';
import AdminLayout from '@/components/admin/AdminLayout';
import Home from '@/pages/Home';
import Profil from '@/pages/Profil';
import Statistik from '@/pages/Statistik';
import Majelis from '@/pages/Majelis';
import Jadwal from '@/pages/Jadwal';
import Warta from '@/pages/Warta';
import WartaDetail from '@/pages/WartaDetail';
import Berita from '@/pages/Berita';
import BeritaDetail from '@/pages/BeritaDetail';
import Login from '@/pages/Login';
import NotFound from '@/pages/NotFound';
import AdminDashboard from '@/pages/admin/Dashboard';
import AdminProfil from '@/pages/admin/AdminProfil';
import AdminDataJemaat from '@/pages/admin/AdminDataJemaat';
import AdminPengurus from '@/pages/admin/AdminPengurus';
import AdminJadwal from '@/pages/admin/AdminJadwal';
import AdminWarta from '@/pages/admin/AdminWarta';
import AdminBerita from '@/pages/admin/AdminBerita';
import AdminAkun from '@/pages/admin/AdminAkun';

// One <Route> per page in src/pages; BrowserRouter already wraps this in main.tsx.
export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route
          path="/"
          element={<Home />}
        />
        <Route
          path="/profil"
          element={<Profil />}
        />
        <Route
          path="/statistik"
          element={<Statistik />}
        />
        <Route
          path="/majelis"
          element={<Majelis />}
        />
        <Route
          path="/jadwal"
          element={<Jadwal />}
        />
        <Route
          path="/warta"
          element={<Warta />}
        />
        <Route
          path="/warta/:id"
          element={<WartaDetail />}
        />
        <Route
          path="/berita"
          element={<Berita />}
        />
        <Route
          path="/berita/:id"
          element={<BeritaDetail />}
        />
      </Route>
      <Route
        path="/login"
        element={<Login />}
      />
      <Route
        path="/admin"
        element={<AdminLayout />}
      >
        <Route
          index
          element={<AdminDashboard />}
        />
        <Route
          path="profil"
          element={<AdminProfil />}
        />
        <Route
          path="data-jemaat"
          element={<AdminDataJemaat />}
        />
        <Route
          path="pengurus"
          element={<AdminPengurus />}
        />
        <Route
          path="jadwal"
          element={<AdminJadwal />}
        />
        <Route
          path="warta"
          element={<AdminWarta />}
        />
        <Route
          path="berita"
          element={<AdminBerita />}
        />
        <Route
          path="akun"
          element={<AdminAkun />}
        />
      </Route>
      <Route
        path="*"
        element={<NotFound />}
      />
    </Routes>
  );
}
