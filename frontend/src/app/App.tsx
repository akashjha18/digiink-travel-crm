import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider, CssBaseline, Box, CircularProgress } from "@mui/material";
import { theme } from "../theme/theme";
import { AuthProvider } from "../hooks/useAuth";
import { ClientLayout } from "../layouts/ClientLayout";
import { SuperAdminLayout } from "../layouts/SuperAdminLayout";
import { ProtectedRoute } from "../routes/ProtectedRoute";

const ClientLoginPage = lazy(() => import("../pages/auth/ClientLoginPage").then(m => ({ default: m.ClientLoginPage })));
const SuperAdminLoginPage = lazy(() => import("../pages/auth/SuperAdminLoginPage").then(m => ({ default: m.SuperAdminLoginPage })));
const ClientForgotPasswordPage = lazy(() => import("../pages/auth/ClientForgotPasswordPage").then(m => ({ default: m.ClientForgotPasswordPage })));
const AdminForgotPasswordPage = lazy(() => import("../pages/auth/AdminForgotPasswordPage").then(m => ({ default: m.AdminForgotPasswordPage })));
const VerifyOtpPage = lazy(() => import("../pages/auth/VerifyOtpPage").then(m => ({ default: m.VerifyOtpPage })));
const ChangePasswordPage = lazy(() => import("../pages/auth/ChangePasswordPage").then(m => ({ default: m.ChangePasswordPage })));
const OnboardingWizardPage = lazy(() => import("../pages/onboarding/OnboardingWizardPage").then(m => ({ default: m.OnboardingWizardPage })));
const DashboardPage = lazy(() => import("../pages/client/DashboardPage").then(m => ({ default: m.DashboardPage })));
const ProfilePage = lazy(() => import("../pages/client/ProfilePage").then(m => ({ default: m.ProfilePage })));
const PaymentRenewalPage = lazy(() => import("../pages/client/PaymentRenewalPage").then(m => ({ default: m.PaymentRenewalPage })));
const CustomersPage = lazy(() => import("../pages/customers/CustomersPage").then(m => ({ default: m.CustomersPage })));
const CustomerDetailPage = lazy(() => import("../pages/customers/CustomerDetailPage").then(m => ({ default: m.CustomerDetailPage })));
const EnquiriesListPage = lazy(() => import("../pages/enquiries/EnquiriesListPage").then(m => ({ default: m.EnquiriesListPage })));
const EnquiryDetailPage = lazy(() => import("../pages/enquiries/EnquiryDetailPage").then(m => ({ default: m.EnquiryDetailPage })));
const PipelinePage = lazy(() => import("../pages/enquiries/PipelinePage").then(m => ({ default: m.PipelinePage })));
const StaffPage = lazy(() => import("../pages/staff/StaffPage").then(m => ({ default: m.StaffPage })));
const RoleBuilderPage = lazy(() => import("../pages/roles/RoleBuilderPage").then(m => ({ default: m.RoleBuilderPage })));
const QuotationsListPage = lazy(() => import("../pages/quotations/QuotationsListPage").then(m => ({ default: m.QuotationsListPage })));
const QuotationBuilderPage = lazy(() => import("../pages/quotations/QuotationBuilderPage").then(m => ({ default: m.QuotationBuilderPage })));
const QuotationDetailPage = lazy(() => import("../pages/quotations/QuotationDetailPage").then(m => ({ default: m.QuotationDetailPage })));
const ItinerariesListPage = lazy(() => import("../pages/itineraries/ItinerariesListPage").then(m => ({ default: m.ItinerariesListPage })));
const ItineraryBuilderPage = lazy(() => import("../pages/itineraries/ItineraryBuilderPage").then(m => ({ default: m.ItineraryBuilderPage })));
const PublicItineraryPage = lazy(() => import("../pages/public/PublicItineraryPage").then(m => ({ default: m.PublicItineraryPage })));
const DriverDutySlipMobilePage = lazy(() => import("../pages/duty-slip/DriverDutySlipMobilePage").then(m => ({ default: m.DriverDutySlipMobilePage })));
const GuestDocumentUploadPage = lazy(() => import("../pages/public/GuestDocumentUploadPage").then(m => ({ default: m.GuestDocumentUploadPage })));
const PublicLeadCapturePage = lazy(() => import("../pages/public/PublicLeadCapturePage").then(m => ({ default: m.PublicLeadCapturePage })));
const BookingsListPage = lazy(() => import("../pages/bookings/BookingsListPage").then(m => ({ default: m.BookingsListPage })));
const BookingDetailPage = lazy(() => import("../pages/bookings/BookingDetailPage").then(m => ({ default: m.BookingDetailPage })));
const BookingEditPage = lazy(() => import("../pages/bookings/BookingEditPage").then(m => ({ default: m.BookingEditPage })));
const ReceivablesPage = lazy(() => import("../pages/receivables/ReceivablesPage").then(m => ({ default: m.ReceivablesPage })));
const InvoicesListPage = lazy(() => import("../pages/invoices/InvoicesListPage").then(m => ({ default: m.InvoicesListPage })));
const InvoiceDetailPage = lazy(() => import("../pages/invoices/InvoiceDetailPage").then(m => ({ default: m.InvoiceDetailPage })));
const ReportsPage = lazy(() => import("../pages/reports/ReportsPage").then(m => ({ default: m.ReportsPage })));
const AutomationPage = lazy(() => import("../pages/automation/AutomationPage").then(m => ({ default: m.AutomationPage })));
const BranchesPage = lazy(() => import("../pages/branches/BranchesPage").then(m => ({ default: m.BranchesPage })));
const WhatsAppPage = lazy(() => import("../pages/whatsapp/WhatsAppPage").then(m => ({ default: m.WhatsAppPage })));
const CustomFieldsPage = lazy(() => import("../pages/custom-fields/CustomFieldsPage").then(m => ({ default: m.CustomFieldsPage })));
const SuppliersPage = lazy(() => import("../pages/suppliers/SuppliersPage").then(m => ({ default: m.SuppliersPage })));
const DriversPage = lazy(() => import("../pages/drivers/DriversPage").then(m => ({ default: m.DriversPage })));
const VehiclesPage = lazy(() => import("../pages/vehicles/VehiclesPage").then(m => ({ default: m.VehiclesPage })));
const VehicleDetailPage = lazy(() => import("../pages/vehicles/VehicleDetailPage").then(m => ({ default: m.VehicleDetailPage })));
const TripsListPage = lazy(() => import("../pages/trips/TripsListPage").then(m => ({ default: m.TripsListPage })));
const TripDetailPage = lazy(() => import("../pages/trips/TripDetailPage").then(m => ({ default: m.TripDetailPage })));
const SuperAdminDashboardPage = lazy(() => import("../pages/super-admin/SuperAdminDashboardPage").then(m => ({ default: m.SuperAdminDashboardPage })));
const ClientsListPage = lazy(() => import("../pages/super-admin/ClientsListPage").then(m => ({ default: m.ClientsListPage })));
const ClientDetailPage = lazy(() => import("../pages/super-admin/ClientDetailPage").then(m => ({ default: m.ClientDetailPage })));
const PlanManagerPage = lazy(() => import("../pages/super-admin/PlanManagerPage").then(m => ({ default: m.PlanManagerPage })));
const PaymentNoticesPage = lazy(() => import("../pages/super-admin/PaymentNoticesPage").then(m => ({ default: m.PaymentNoticesPage })));
const AuditLogPage = lazy(() => import("../pages/super-admin/AuditLogPage").then(m => ({ default: m.AuditLogPage })));
const SystemHealthPage = lazy(() => import("../pages/super-admin/SystemHealthPage").then(m => ({ default: m.SystemHealthPage })));

const queryClient = new QueryClient();

function PageLoader() {
  return (
    <Box
      role="status"
      aria-label="Loading page"
      sx={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "50vh" }}
    >
      <CircularProgress size={32} />
    </Box>
  );
}

export function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/login" element={<ClientLoginPage />} />
                <Route path="/view/:shareSlug" element={<PublicItineraryPage />} />
                <Route path="/duty-slip/:shareToken" element={<DriverDutySlipMobilePage />} />
                <Route path="/upload-docs/:shareToken" element={<GuestDocumentUploadPage />} />
                <Route path="/lead-form/:clientCode" element={<PublicLeadCapturePage />} />
                <Route path="/inquiry/:clientCode" element={<PublicLeadCapturePage />} />
                <Route path="/admin/login" element={<SuperAdminLoginPage />} />
                <Route path="/forgot-password" element={<ClientForgotPasswordPage />} />
                <Route path="/reset-password" element={<ClientForgotPasswordPage />} />
                <Route path="/admin/forgot-password" element={<AdminForgotPasswordPage />} />
                <Route path="/verify-otp" element={<VerifyOtpPage />} />

                <Route element={<ProtectedRoute allow={["CLIENT_USER"]} />}>
                  <Route path="/change-password" element={<ChangePasswordPage />} />
                  <Route path="/onboarding" element={<OnboardingWizardPage />} />
                  <Route path="/payment-renewal" element={<PaymentRenewalPage />} />

                  <Route element={<ClientLayout />}>
                    <Route path="/app/dashboard" element={<DashboardPage />} />
                    <Route path="/app/profile" element={<ProfilePage />} />
                    <Route path="/app/customers" element={<CustomersPage />} />
                    <Route path="/app/customers/:id" element={<CustomerDetailPage />} />
                    <Route path="/app/enquiries" element={<EnquiriesListPage />} />
                    <Route path="/app/enquiries/:id" element={<EnquiryDetailPage />} />
                    <Route path="/app/pipeline" element={<PipelinePage />} />
                    <Route path="/app/staff" element={<StaffPage />} />
                    <Route path="/app/roles" element={<RoleBuilderPage />} />
                    <Route path="/app/quotations" element={<QuotationsListPage />} />
                    <Route path="/app/quotations/new" element={<QuotationBuilderPage />} />
                    <Route path="/app/quotations/:id" element={<QuotationDetailPage />} />
                    <Route path="/app/quotations/:id/new-version" element={<QuotationBuilderPage />} />
                    <Route path="/app/itineraries" element={<ItinerariesListPage />} />
                    <Route path="/app/itineraries/new" element={<ItineraryBuilderPage />} />
                    <Route path="/app/itineraries/:id/edit" element={<ItineraryBuilderPage />} />
                    <Route path="/app/bookings" element={<BookingsListPage />} />
                    <Route path="/app/bookings/:id" element={<BookingDetailPage />} />
                    <Route path="/app/bookings/:id/edit" element={<BookingEditPage />} />
                    <Route path="/app/suppliers" element={<SuppliersPage />} />
                    <Route path="/app/receivables" element={<ReceivablesPage />} />
                    <Route path="/app/invoices" element={<InvoicesListPage />} />
                    <Route path="/app/invoices/:id" element={<InvoiceDetailPage />} />
                    <Route path="/app/reports" element={<ReportsPage />} />
                    <Route path="/app/automation" element={<AutomationPage />} />
                    <Route path="/app/branches" element={<BranchesPage />} />
                    <Route path="/app/whatsapp" element={<WhatsAppPage />} />
                    <Route path="/app/custom-fields" element={<CustomFieldsPage />} />
                    <Route path="/app/trips" element={<TripsListPage />} />
                    <Route path="/app/trips/:id" element={<TripDetailPage />} />
                    <Route path="/app/drivers" element={<DriversPage />} />
                    <Route path="/app/vehicles" element={<VehiclesPage />} />
                    <Route path="/app/vehicles/:id" element={<VehicleDetailPage />} />
                  </Route>
                </Route>

                <Route element={<ProtectedRoute allow={["SUPER_ADMIN"]} />}>
                  <Route element={<SuperAdminLayout />}>
                    <Route path="/super-admin/dashboard" element={<SuperAdminDashboardPage />} />
                    <Route path="/super-admin/clients" element={<ClientsListPage />} />
                    <Route path="/super-admin/clients/:id" element={<ClientDetailPage />} />
                    <Route path="/super-admin/plans" element={<PlanManagerPage />} />
                    <Route path="/super-admin/payment-notices" element={<PaymentNoticesPage />} />
                    <Route path="/super-admin/audit-logs" element={<AuditLogPage />} />
                    <Route path="/super-admin/system-health" element={<SystemHealthPage />} />
                  </Route>
                </Route>

                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}