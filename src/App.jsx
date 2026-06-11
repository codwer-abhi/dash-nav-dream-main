import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DashboardLayout } from "./components/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import BanquetBilling from "./pages/finance/BanquetBilling";
import InquiryFollowUp from "./pages/finance/InquiryFollowUp";
import PerformaInvoice from "./pages/finance/PerformaInvoice";
import SalesRegister from "./pages/reports/SalesRegister";
import CashierReport from "./pages/reports/CashierReport";
import DailyFunctionSheet from "./pages/reports/DailyFunctionSheet";
import ProtectedRoute from "./components/ProtectedRoute";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Logout from "./components/Logout";
import FormsComponent from "./components/FormsComponent";
import BusinessSource from "./components/BusinessSource";
import GuestStatus from "./components/Gueststatus";
import ChargeMaster from "./components/ChargeMaster";
import PlanMaster from "./components/PlanMaster";
import RoomFeature from "./components/RoomFeature";
import RoomCategory from "./components/RoomCategory";
import RoomMaster from "./components/RoomMaster";
import CheckInForm from "./components/WalkinCheckin";
import BookingSource from "./components/BookingSource";
import RoomStatus from "./components/RoomStatus";
import CompanyMaster from "./components/Company";
import GroupAccount from "./components/GroupAccount";
import LedgerAccount from "./components/LedgerAccount";
import TaxMaster from "./components/TaxMaster";
import TaxStructure from "./components/TaxStructure";
import PaymentType from "./components/PaymentMaster";
import PrintingSetup from "./components/PrintingSetup";
import UserMaster from "./components/UserMaster";
import UserPermission from "./components/UserPermission";
import SundryMaster from "./components/SundryMaster";
import CountryRegister from "./components/CountryRegister";
import StateRegister from "./components/StateRegister";
import CityRegister from "./components/CityRegister";
import DepartmentRegister from "./components/DepartmentRegister";
import LedgerRegister from "./components/LedgerRegister";
import UnitMaster from "./components/UnitMaster";
import NightAuditChargePosting from "./components/NightAuditChargePosting";
import NightAuditProcess from "./components/NightAuditProcess";
import OutletSetup from "./components/OutletSetup";
import VoucherFormula from "./components/VoucherFormula";
import ServerMaster from "./components/ServerMaster";
import TableMaster from "./components/TableMaster";
import ItemMaster from "./components/ItemMaster";
import ItemGroupMaster from "./components/ItemGroupMaster";
import MenuCategoryMaster from "./components/MenuCategory";
import MenuItemMaster from "./components/MenuItem";
import MealTimeRegister from "./components/MealTimeRegister";
import NCTypeMaster from "./components/NcTypeRegister";
import ParameterTabs from "./components/ParameterTabs";
import RewardPointsMaster from "./components/RewardPointsMaster";
import AnalysisReport from "./components/AnalysisReport";
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout><Dashboard /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/front-office/form-parameter" element={<ProtectedRoute><DashboardLayout><FormsComponent /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/front-office/business-source" element={<ProtectedRoute><DashboardLayout><BusinessSource /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/front-office/guest-status" element={<ProtectedRoute><DashboardLayout><GuestStatus /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/front-office/charge-master" element={<ProtectedRoute><DashboardLayout><ChargeMaster /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/front-office/plan-master" element={<ProtectedRoute><DashboardLayout><PlanMaster /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/front-office/room-features" element={<ProtectedRoute><DashboardLayout><RoomFeature /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/front-office/room-category" element={<ProtectedRoute><DashboardLayout><RoomCategory /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/front-office/booking-source" element={<ProtectedRoute><DashboardLayout><BookingSource /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/front-office/company-master" element={<ProtectedRoute><DashboardLayout><CompanyMaster /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/general-setup/payment-type" element={<ProtectedRoute><DashboardLayout><PaymentType /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/general-setup/printing-setup" element={<ProtectedRoute><DashboardLayout><PrintingSetup /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/general-setup/tax-master" element={<ProtectedRoute><DashboardLayout><TaxMaster /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/general-setup/tax-structure" element={<ProtectedRoute><DashboardLayout><TaxStructure /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/Utility/user-master" element={<ProtectedRoute><DashboardLayout><UserMaster /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/Utility/user-permission" element={<ProtectedRoute><DashboardLayout><UserPermission /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/Utility/sundry-master" element={<ProtectedRoute><DashboardLayout><SundryMaster /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/Utility/country-master" element={<ProtectedRoute><DashboardLayout><CountryRegister /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/Utility/state-master" element={<ProtectedRoute><DashboardLayout><StateRegister /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/Utility/city-master" element={<ProtectedRoute><DashboardLayout><CityRegister /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/Utility/ledger" element={<ProtectedRoute><DashboardLayout><LedgerRegister /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/Utility/department" element={<ProtectedRoute><DashboardLayout><DepartmentRegister /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/Utility/unit-master" element={<ProtectedRoute><DashboardLayout><UnitMaster /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/outlet-setup/setup-outlet" element={<ProtectedRoute><DashboardLayout><OutletSetup /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/outlet-setup/voucher-formula" element={<ProtectedRoute><DashboardLayout><VoucherFormula /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/outlet-setup/server-master" element={<ProtectedRoute><DashboardLayout><ServerMaster /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/outlet-setup/table-master" element={<ProtectedRoute><DashboardLayout><TableMaster /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/outlet-setup/item-master" element={<ProtectedRoute><DashboardLayout><ItemMaster /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/outlet-setup/menu-category-master" element={<ProtectedRoute><DashboardLayout><MenuCategoryMaster /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/outlet-setup/item-group-master" element={<ProtectedRoute><DashboardLayout><ItemGroupMaster /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/outlet-setup/menu-item-master" element={<ProtectedRoute><DashboardLayout><MenuItemMaster /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/outlet-setup/meal-time-register" element={<ProtectedRoute><DashboardLayout><MealTimeRegister /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/outlet-setup/nc-type-master" element={<ProtectedRoute><DashboardLayout><NCTypeMaster /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/outlet-setup/reward-points" element={<ProtectedRoute><DashboardLayout><RewardPointsMaster /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/outlet-setup/parameter-setup" element={<ProtectedRoute><DashboardLayout><ParameterTabs /></DashboardLayout></ProtectedRoute>} />
          <Route path="/finance/master/group-account" element={<ProtectedRoute><DashboardLayout><GroupAccount /></DashboardLayout></ProtectedRoute>} />
          <Route path="/finance/master/ledger-account" element={<ProtectedRoute><DashboardLayout><LedgerAccount /></DashboardLayout></ProtectedRoute>} />
          <Route path="/main-setup/front-office/room-master" element={<ProtectedRoute><DashboardLayout><RoomMaster /></DashboardLayout></ProtectedRoute>} />
          <Route path="/front-office/room-status" element={<ProtectedRoute><DashboardLayout><RoomStatus /></DashboardLayout></ProtectedRoute>} />
          <Route path="/finance/banquet-billing" element={<ProtectedRoute><DashboardLayout><BanquetBilling /></DashboardLayout></ProtectedRoute>} />
          <Route path="/finance/inquiry-follow-up" element={<ProtectedRoute><DashboardLayout><InquiryFollowUp /></DashboardLayout></ProtectedRoute>} />
          <Route path="/finance/performa-invoice" element={ <ProtectedRoute><DashboardLayout><PerformaInvoice /></DashboardLayout></ProtectedRoute>} />
          <Route path="/reports/analysis-report" element={ <ProtectedRoute><DashboardLayout><AnalysisReport /></DashboardLayout></ProtectedRoute>} />
          <Route path="/reports/sales-register" element={ <ProtectedRoute><DashboardLayout><SalesRegister /></DashboardLayout></ProtectedRoute>} />
          <Route path="/reports/cashier-report" element={ <ProtectedRoute><DashboardLayout><CashierReport /></DashboardLayout></ProtectedRoute>} />
          <Route path="/reports/daily-function-sheet" element={ <ProtectedRoute><DashboardLayout><DailyFunctionSheet /></DashboardLayout></ProtectedRoute>} />
          <Route path="/front-office/walkin-checkin" element={ <ProtectedRoute><DashboardLayout><CheckInForm /></DashboardLayout></ProtectedRoute>} />
          <Route path="/reports/booking-inquiry-detail" element={<ProtectedRoute><DashboardLayout><div className="text-2xl">Booking Inquiry Detail</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/reports/outstanding-report" element={<ProtectedRoute><DashboardLayout><div className="text-2xl">Outstanding Report</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/reports/company-wise-sale" element={<ProtectedRoute><DashboardLayout><div className="text-2xl">Company Wise Sale Report</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/reports/item-wise-sales" element={<ProtectedRoute><DashboardLayout><div className="text-2xl">Item Wise Sales Report</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/tax-report/tax-reports" element={ <ProtectedRoute><DashboardLayout><div className="text-2xl">Tax Reports</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/night-audit/charge-posting" element={ <ProtectedRoute><DashboardLayout><NightAuditChargePosting/></DashboardLayout></ProtectedRoute>} />
          <Route path="/night-audit/reverse" element={ <ProtectedRoute><DashboardLayout><div className="text-2xl">Reverse Night Audit</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/night-audit/account-posting" element={ <ProtectedRoute><DashboardLayout><div className="text-2xl">Account Posting</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/operation/charges-posting" element={ <ProtectedRoute><DashboardLayout><div className="text-2xl">Charges Posting</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/operation/night-audit-process" element={ <ProtectedRoute><DashboardLayout><NightAuditProcess/></DashboardLayout></ProtectedRoute>} />
          <Route path="/operation/reverse-night-audit" element={ <ProtectedRoute><DashboardLayout><div className="text-2xl">Reverse Night Audit</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/operation/account-posting" element={ <ProtectedRoute><DashboardLayout><div className="text-2xl">Account Posting</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/log/night-audit-log" element={ <ProtectedRoute><DashboardLayout><div className="text-2xl">Night Audit Log</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/log/charges-remove-log" element={ <ProtectedRoute><DashboardLayout><div className="text-2xl">Charges Remove Log</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/gst-reports/gstr-1" element={ <ProtectedRoute><DashboardLayout><div className="text-2xl">GSTR-1</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/members/list" element={<ProtectedRoute><DashboardLayout><div className="text-2xl">Member List</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/members/add" element={<ProtectedRoute><DashboardLayout><div className="text-2xl">Add Member</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/hr/employee-list" element={<ProtectedRoute><DashboardLayout><div className="text-2xl">Employee List</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/hr/payroll" element={<ProtectedRoute><DashboardLayout><div className="text-2xl">Payroll</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/maintenance/settings" element={<ProtectedRoute><DashboardLayout><div className="text-2xl">System Settings</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/maintenance/backup" element={<ProtectedRoute><DashboardLayout><div className="text-2xl">Backup</div></DashboardLayout></ProtectedRoute>} />
          <Route path="/Logout" element={<Logout/>} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
