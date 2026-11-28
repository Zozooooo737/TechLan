import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminRoute from './components/common/AdminRoute';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Profil from './pages/auth/Profil';
import Catalogue from './pages/catalogue/Catalogue';
import EquipmentDetail from './pages/catalogue/EquipmentDetail';
import Panier from './pages/panier/Panier';
import MesReservations from './pages/reservations/MesReservations';
import MesEvents from './pages/events/MesEvents';
import EventForm from './pages/events/EventForm';
import EventDetail from './pages/events/EventDetail';
import AdminEquipments from './pages/admin/AdminEquipments';
import EquipmentForm from './pages/admin/EquipmentForm';
import AdminReservations from './pages/admin/AdminReservations';
import AdminEvents from './pages/admin/AdminEvents';
import NotFound from './pages/NotFound';

// Composant racine
function App() {
  return (
    <Layout>
      <Routes>
        {/* Pages publiques */}
        <Route path="/" element={<Catalogue />} />
        <Route path="/materiels/:id" element={<EquipmentDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Pages des utilisateurs connectés */}
        <Route path="/profil" element={<ProtectedRoute><Profil /></ProtectedRoute>} />
        <Route path="/panier" element={<ProtectedRoute><Panier /></ProtectedRoute>} />
        <Route path="/reservations" element={<ProtectedRoute><MesReservations /></ProtectedRoute>} />
        <Route path="/events" element={<ProtectedRoute><MesEvents /></ProtectedRoute>} />
        <Route path="/events/nouveau" element={<ProtectedRoute><EventForm /></ProtectedRoute>} />
        <Route path="/events/:id" element={<ProtectedRoute><EventDetail /></ProtectedRoute>} />
        <Route path="/events/:id/modifier" element={<ProtectedRoute><EventForm /></ProtectedRoute>} />

        {/* Pages des administrateurs */}
        <Route path="/admin/materiels" element={<AdminRoute><AdminEquipments /></AdminRoute>} />
        <Route path="/admin/materiels/nouveau" element={<AdminRoute><EquipmentForm /></AdminRoute>} />
        <Route path="/admin/materiels/:id/modifier" element={<AdminRoute><EquipmentForm /></AdminRoute>} />
        <Route path="/admin/reservations" element={<AdminRoute><AdminReservations /></AdminRoute>} />
        <Route path="/admin/events" element={<AdminRoute><AdminEvents /></AdminRoute>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}

export default App;
