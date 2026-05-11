import { BrowserRouter, Routes, Route } from 'react-router-dom';
import NavBar from '@/components/NavBar';
import Landing from '@/pages/Landing';
import Pricing from '@/pages/Pricing';
import SignUp from '@/pages/SignUp';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Properties from '@/pages/Properties';
import TransactionsPage from '@/pages/Transactions';
import ReportsPage from '@/pages/Reports';

export default function App() {
  return (
    <BrowserRouter>
      <NavBar />
      <main>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/properties" element={<Properties />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
