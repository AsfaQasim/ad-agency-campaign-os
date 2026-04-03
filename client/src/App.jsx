import { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import BriefBuilder from './components/BriefBuilder';

export default function App() {
  const [page, setPage] = useState('dashboard');

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
        <Sidebar activePage={page} onNavigate={setPage} />
        <main className="ml-64 p-8">
          {page === 'dashboard' && <Dashboard />}
          {page === 'brief' && <BriefBuilder />}
        </main>
      </div>
    </ThemeProvider>
  );
}
