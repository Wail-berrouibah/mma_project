import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import SiteLayout from './components/layout/SiteLayout'
import Loader from './components/common/Loader'
import AdminCatalog from './pages/AdminCatalog'
import BookDetails from './pages/BookDetails'
import Cart from './pages/Cart'
import Categories from './pages/Categories'
import Checkout from './pages/Checkout'
import Contact from './pages/Contact'
import DigitalBooks from './pages/DigitalBooks'
import Discover from './pages/Discover'
import Exchange from './pages/Exchange'
import ForgotPassword from './pages/ForgotPassword'
import Home from './pages/Home'
import ListingForm from './pages/ListingForm'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Profile from './pages/Profile'
import Register from './pages/Register'
import ResetPassword from './pages/ResetPassword'
import SellerDashboard from './pages/SellerDashboard'
import VerifyEmail from './pages/VerifyEmail'

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return <Loader label="Opening your account" className="py-32" />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}

function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth()

  if (loading) {
    return <Loader label="Checking permissions" className="py-32" />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />
  }

  return children
}

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/books" element={<Discover />} />
        <Route path="/books/:id" element={<BookDetails />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/cart" element={<Cart />} />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller"
          element={
            <ProtectedRoute>
              <SellerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller/listings/new"
          element={
            <ProtectedRoute>
              <ListingForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller/listings/:id/edit"
          element={
            <ProtectedRoute>
              <ListingForm />
            </ProtectedRoute>
          }
        />
        <Route path="/digital" element={<DigitalBooks />} />
        <Route path="/exchange" element={<Exchange />} />
        <Route path="/contact" element={<Contact />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/dashboard" element={<Navigate to="/profile" replace />} />
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminCatalog />
          </AdminRoute>
        }
      />
    </Routes>
  )
}
