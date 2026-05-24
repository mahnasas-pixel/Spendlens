import { useState } from 'react';
import { SpendProvider, useSpendContext } from './context/SpendContext';
import UploadDropzone from './components/UploadDropzone';
import DashboardPage from './pages/DashboardPage';
import AnomaliesPage from './pages/AnomaliesPage';
import ForecastPage from './pages/ForecastPage';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'upload',    label: 'Datasets',  icon: 'database' },
  { id: 'anomalies', label: 'Analytics',  icon: 'monitoring' },
  { id: 'forecast',  label: 'Experiments',icon: 'science' },
];

const BOTTOM_NAV = [
  { id: 'help', label: 'Help Center', icon: 'help' },
  { id: 'api',  label: 'API',         icon: 'code' },
];

function Layout() {
  const { transactions, resetData } = useSpendContext();
  const [activeTab, setActiveTab] = useState('upload');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auto-switch away from upload tab once data arrives
  if (transactions.length > 0 && activeTab === 'upload') {
    setActiveTab('dashboard');
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return transactions.length > 0 ? <DashboardPage onNavigate={setActiveTab} /> : <UploadDropzone />;
      case 'upload':
        return <UploadDropzone />;
      case 'anomalies':
        return transactions.length > 0 ? <AnomaliesPage /> : <UploadDropzone />;
      case 'forecast':
        return transactions.length > 0 ? <ForecastPage /> : <UploadDropzone />;
      default:
        return <UploadDropzone />;
    }
  };

  const pageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Dashboard Overview';
      case 'upload':    return 'Upload Dataset';
      case 'anomalies': return 'Anomaly Analytics';
      case 'forecast':  return 'Forecast Experiments';
      default: return 'Dashboard';
    }
  };

  return (
    <div className="bg-background text-on-background h-full flex flex-col md:flex-row antialiased min-h-screen">
      {/* ── Mobile TopNavBar ── */}
      <nav className="md:hidden flex justify-between items-center w-full px-6 py-4 bg-background border-b border-primary/20 sticky top-0 z-50">
        <div className="font-headline text-[28px] leading-[1.2] text-primary tracking-tight">Spendlens</div>
        <div className="flex items-center gap-4 text-primary">
          <span className="material-symbols-outlined cursor-pointer hover:text-primary/70 transition-colors duration-200">notifications</span>
          <span className="material-symbols-outlined cursor-pointer hover:text-primary/70 transition-colors duration-200">settings</span>
        </div>
      </nav>

      {/* ── Desktop SideNavBar ── */}
      <nav className="hidden md:flex flex-col h-screen py-stack-md bg-surface-container-low w-64 border-r border-primary/20 shrink-0 sticky top-0">
        <div className="px-padding-container mb-stack-lg">
          <div className="flex items-center gap-3 mb-stack-md">
            <div className="w-10 h-10 bg-primary text-on-primary rounded flex items-center justify-center font-bold text-sm">SL</div>
            <div>
              <h1 className="font-headline text-[24px] leading-[1.3] font-medium text-primary m-0 p-0">Spendlens AI</h1>
              <p className="font-body text-[13px] leading-[1.2] tracking-[0.05em] font-medium text-on-surface-variant m-0 p-0">Finance Division</p>
            </div>
          </div>
          {transactions.length > 0 && (
            <button
              onClick={resetData}
              className="w-full bg-primary text-on-primary font-body text-[16px] leading-[1.5] font-light py-3 rounded hover:opacity-90 transition-opacity cursor-pointer"
            >
              New Analysis
            </button>
          )}
        </div>

        <ul className="flex-1 flex flex-col gap-1 px-2 list-none m-0 p-0">
          {NAV_ITEMS.map(item => {
            const isActive = activeTab === item.id;
            const isDisabled = transactions.length === 0 && item.id !== 'upload';
            return (
              <li key={item.id}>
                <button
                  disabled={isDisabled}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 font-body text-[13px] leading-[1.2] tracking-[0.05em] font-medium border-0 cursor-pointer transition-all duration-200
                    ${isActive
                      ? 'text-primary font-bold bg-surface-bright border-y border-primary/20'
                      : 'text-on-surface-variant hover:bg-surface-container-highest rounded bg-transparent'}
                    ${isDisabled ? 'opacity-40 cursor-not-allowed' : ''}
                  `}
                >
                  <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-auto px-2 border-t border-primary/20 pt-stack-sm">
          {BOTTOM_NAV.map(item => (
            <a key={item.id} href="#" className="flex items-center gap-3 px-3 py-2 text-on-surface-variant hover:bg-surface-container-highest transition-colors rounded no-underline font-body text-[13px] leading-[1.2] tracking-[0.05em] font-medium">
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      {/* ── Main Content Canvas ── */}
      <main className="flex-1 flex flex-col min-h-screen overflow-y-auto">
        {/* Desktop TopNavBar */}
        <header className="hidden md:flex justify-between items-center w-full px-margin-page py-6 border-b border-primary/20 bg-background sticky top-0 z-40">
          <h2 className="font-headline text-[32px] leading-[1.2] text-primary m-0">{pageTitle()}</h2>
          <div className="flex items-center gap-6">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">search</span>
              <input
                className="pl-10 pr-4 py-2 bg-transparent border-b border-primary text-[16px] font-body font-light focus:outline-none focus:border-b-2 placeholder:text-outline w-64"
                placeholder="Search projects, models..."
                type="text"
              />
            </div>
            <div className="flex items-center gap-4 text-primary">
              <span className="material-symbols-outlined cursor-pointer hover:opacity-80">notifications</span>
              <span className="material-symbols-outlined cursor-pointer hover:opacity-80">settings</span>
              <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-sm">U</div>
            </div>
          </div>
        </header>

        <div className="p-6 md:p-margin-page pt-stack-lg max-w-7xl mx-auto w-full">
          {renderContent()}
        </div>
      </main>

      {/* ── Mobile Bottom Navigation ── */}
      <nav className="md:hidden flex justify-around items-center w-full bg-background border-t border-primary/20 py-2 fixed bottom-0 z-50">
        {NAV_ITEMS.map(item => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center p-2 border-0 bg-transparent cursor-pointer transition-colors
                ${isActive ? 'text-primary' : 'text-on-surface-variant'}`}
            >
              <span className="material-symbols-outlined" data-weight={isActive ? 'fill' : undefined}>{item.icon}</span>
              <span className="font-body text-[10px] mt-1">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <SpendProvider>
      <Layout />
    </SpendProvider>
  );
}
