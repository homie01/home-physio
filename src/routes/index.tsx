import type { ReactElement } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { homeForRole, useAuthStore } from "@/store/useAuthStore";
import type { Role } from "@/types";

import PublicLayout from "@/layouts/PublicLayout";
import ClientLayout from "@/layouts/ClientLayout";
import PhysioLayout from "@/layouts/PhysioLayout";
import AdminLayout from "@/layouts/AdminLayout";

import Login from "@/pages/auth/Login";
import Landing from "@/pages/public/Landing";
import About from "@/pages/public/About";
import Directory from "@/pages/public/Directory";
import PhysioProfile from "@/pages/public/PhysioProfile";

import Overview from "@/pages/client/Overview";
import Booking from "@/pages/client/Booking";
import Appointments from "@/pages/client/Appointments";
import Tracking from "@/pages/client/Tracking";
import Posture from "@/pages/client/Posture";
import Exercises from "@/pages/client/Exercises";
import { MedicalProfile, Notifications, Payments, Settings } from "@/pages/client/Account";

import PhysioHome from "@/pages/physio/PhysioHome";
import PhysioBookings from "@/pages/physio/PhysioBookings";
import PhysioJob from "@/pages/physio/PhysioJob";
import PhysioTravel from "@/pages/physio/PhysioTravel";
import { PhysioArrival, PhysioDone, PhysioSession } from "@/pages/physio/PhysioSession";
import { PhysioEarnings, PhysioProfile as PhysioProfilePage } from "@/pages/physio/PhysioAccount";

import AdminOverview from "@/pages/admin/Overview";
import AdminPhysios from "@/pages/admin/Physios";
import AdminBookings from "@/pages/admin/Bookings";
import LiveTracking from "@/pages/admin/LiveTracking";
import { AdminCoupons, AdminPackages, AdminServices } from "@/pages/admin/Catalog";
import { AdminPayments, AdminReports } from "@/pages/admin/Finance";
import { AdminPatients, AdminReviews, AdminSettings, AdminSupport } from "@/pages/admin/People";

function Guard({ role, children }: { role: Role; children: ReactElement }) {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Navigate to={`/login?role=${role}`} replace />;
  if (user.role !== role) return <Navigate to={homeForRole(user.role)} replace />;
  return children;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/about" element={<About />} />
        <Route path="/find" element={<Directory basePath="/therapists" />} />
        <Route path="/therapists/:id" element={<PhysioProfile back="/find" />} />
      </Route>
      <Route path="/login" element={<Login />} />

      <Route path="/app" element={<Guard role="patient"><ClientLayout /></Guard>}>
        <Route index element={<Overview />} />
        <Route path="book" element={<Booking />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="find" element={<Directory basePath="/app/therapist" embedded />} />
        <Route path="therapist/:id" element={<PhysioProfile back="/app/find" />} />
        <Route path="track/:id" element={<Tracking />} />
        <Route path="posture" element={<Posture />} />
        <Route path="exercises" element={<Exercises />} />
        <Route path="medical" element={<MedicalProfile />} />
        <Route path="payments" element={<Payments />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="/physio" element={<Guard role="physio"><PhysioLayout /></Guard>}>
        <Route index element={<PhysioHome />} />
        <Route path="bookings" element={<PhysioBookings />} />
        <Route path="earnings" element={<PhysioEarnings />} />
        <Route path="profile" element={<PhysioProfilePage />} />
        <Route path="job/:id" element={<PhysioJob />} />
        <Route path="travel/:id" element={<PhysioTravel />} />
        <Route path="arrival/:id" element={<PhysioArrival />} />
        <Route path="session/:id" element={<PhysioSession />} />
        <Route path="done/:id" element={<PhysioDone />} />
      </Route>

      <Route path="/admin" element={<Guard role="admin"><AdminLayout /></Guard>}>
        <Route index element={<AdminOverview />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="physiotherapists" element={<AdminPhysios />} />
        <Route path="patients" element={<AdminPatients />} />
        <Route path="tracking" element={<LiveTracking />} />
        <Route path="services" element={<AdminServices />} />
        <Route path="packages" element={<AdminPackages />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="coupons" element={<AdminCoupons />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="support" element={<AdminSupport />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
