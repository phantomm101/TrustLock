import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import { WalletProvider } from "./context/WalletContext";
import { Navbar } from "./components/shared/Navbar";
import { Footer } from "./components/shared/Footer";
import { Landing } from "./pages/Landing";
import { ConnectWallet } from "./pages/ConnectWallet";
import { CreateAgreement } from "./pages/CreateAgreement";
import { Toaster } from "sonner";

// Route pages are code-split so they only download when visited
const Dashboard = lazy(() =>
  import("./pages/Dashboard").then((m) => ({ default: m.Dashboard })),
);
const AgreementDetail = lazy(() =>
  import("./pages/AgreementDetail").then((m) => ({ default: m.AgreementDetail })),
);
const Dispute = lazy(() =>
  import("./pages/Dispute").then((m) => ({ default: m.Dispute })),
);

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-700 border-t-blue-500" />
    </div>
  );
}

function App() {
  return (
    <WalletProvider>
      <Router>
        <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-500 selection:text-white">
          <div className="pointer-events-none absolute inset-0 opacity-70">
            <div className="absolute left-[-8%] top-[-10%] h-72 w-72 rounded-full bg-blue-500/10 blur-[64px]" />
            <div className="absolute right-[-6%] top-[18%] h-80 w-80 rounded-full bg-teal-500/8 blur-[64px]" />
            <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-slate-400/8 blur-[64px]" />
          </div>
          <Navbar />
          <main className="flex-grow">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/connect" element={<ConnectWallet />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/create" element={<CreateAgreement />} />
                <Route path="/agreement/:id" element={<AgreementDetail />} />
                <Route path="/dispute/:id" element={<Dispute />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          <Toaster position="bottom-right" theme="dark" richColors />
        </div>
      </Router>
    </WalletProvider>
  );
}

export default App;
