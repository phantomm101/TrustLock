import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { WalletProvider } from "./context/WalletContext";
import { Navbar } from "./components/shared/Navbar";
import { Footer } from "./components/shared/Footer";
import { Landing } from "./pages/Landing";
import { ConnectWallet } from "./pages/ConnectWallet";
import { Dashboard } from "./pages/Dashboard";
import { CreateAgreement } from "./pages/CreateAgreement";
import { AgreementDetail } from "./pages/AgreementDetail";
import { Dispute } from "./pages/Dispute";
import { ScanDelivery } from "./pages/ScanDelivery";
import { Toaster } from "sonner";

function App() {
  return (
    <WalletProvider>
      <Router>
        <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
          <div className="pointer-events-none absolute inset-0 opacity-70">
            <div className="absolute left-[-8%] top-[-10%] h-72 w-72 rounded-full bg-emerald-500/10 blur-[120px]" />
            <div className="absolute right-[-6%] top-[18%] h-80 w-80 rounded-full bg-teal-500/8 blur-[120px]" />
            <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-slate-400/8 blur-[120px]" />
          </div>
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/connect" element={<ConnectWallet />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/create" element={<CreateAgreement />} />
              <Route path="/agreement/:id" element={<AgreementDetail />} />
              <Route path="/scan/:id" element={<ScanDelivery />} />
              <Route path="/dispute/:id" element={<Dispute />} />
            </Routes>
          </main>
          <Footer />
          <Toaster position="bottom-right" theme="dark" richColors />
        </div>
      </Router>
    </WalletProvider>
  );
}

export default App;
