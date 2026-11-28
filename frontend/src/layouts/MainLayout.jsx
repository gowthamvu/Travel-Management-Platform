import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import TourMateChatbot from '../components/TourMateChatbot';
import { useApp } from '../context/AppContext';

export default function MainLayout({ children }) {
  const { toast, theme } = useApp();

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <TourMateChatbot />

        {toast && (
          <div
            role="status"
            className={`fixed bottom-20 right-5 z-50 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-xl transition-all ${
              toast.tone === 'info' ? 'bg-coastal-600' : 'bg-forest-700'
            }`}
          >
            {toast.message}
          </div>
        )}
      </div>
    </div>
  );
}
