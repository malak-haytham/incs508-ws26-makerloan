import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from './auth/ProtectedRoute';
import { ROUTE_ROLES } from './auth/access';
import Layout from './components/Layout';
import F1Page from './features/f1-availability-reservations/F1Page';
import F2Page from './features/f2-checkout-checkin/F2Page';
import F3Page from './features/f3-status-tracking/F3Page';
import F4Page from './features/f4-overdue/F4Page';
import F5Page from './features/f5-safety/F5Page';
import F6Page from './features/f6-equipment-catalog/F6Page';
import Home from './pages/Home';
import Login from './pages/Login';

// One route per feature. Pages restricted by role use the same list as the sidebar (auth/access.ts).
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="availability" element={<F1Page />} />
          <Route element={<ProtectedRoute roles={ROUTE_ROLES['/desk']} />}>
            <Route path="desk" element={<F2Page />} />
          </Route>
          <Route element={<ProtectedRoute roles={ROUTE_ROLES['/tracking']} />}>
            <Route path="tracking" element={<F3Page />} />
          </Route>
          <Route element={<ProtectedRoute roles={ROUTE_ROLES['/overdue']} />}>
            <Route path="overdue" element={<F4Page />} />
          </Route>
          <Route element={<ProtectedRoute roles={ROUTE_ROLES['/safety']} />}>
            <Route path="safety" element={<F5Page />} />
          </Route>
          <Route element={<ProtectedRoute roles={ROUTE_ROLES['/catalog']} />}>
            <Route path="catalog" element={<F6Page />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}