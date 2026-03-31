import { useState, useEffect } from 'react';
import { StoreData } from './types';
import { loadStore, saveStore } from './store';
import MenuView from './components/MenuView';
import AdminPanel from './components/AdminPanel';
import { Lock, Eye, EyeOff } from 'lucide-react';

type View = 'menu' | 'admin-login' | 'admin';

export default function App() {
  const [data, setData] = useState<StoreData>(loadStore());
  const [view, setView] = useState<View>('menu');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    // Check hash for admin route
    const hash = window.location.hash;
    if (hash === '#admin' || hash === '#/admin') {
      setView('admin-login');
    }
  }, []);

  const handleAdminClick = () => {
    setView('admin-login');
    setPassword('');
    setLoginError('');
    window.location.hash = 'admin';
  };

  const handleLogin = () => {
    if (password === data.settings.password) {
      setView('admin');
      setLoginError('');
    } else {
      setLoginError('كلمة المرور غير صحيحة');
    }
  };

  const handleAdminSave = (newData: StoreData) => {
    setData(newData);
    saveStore(newData);
  };

  const handleBackToMenu = () => {
    setView('menu');
    window.location.hash = '';
  };

  // Admin Login
  if (view === 'admin-login') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-50 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-sm">
          <div className="bg-white rounded-3xl shadow-xl p-8 border border-amber-100">
            <div className="text-center mb-6">
              <div className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl"
                style={{ backgroundColor: `${data.settings.primaryColor}15`, color: data.settings.primaryColor }}>
                <Lock size={32} />
              </div>
              <h1 className="text-2xl font-bold text-gray-800">لوحة التحكم</h1>
              <p className="text-sm text-gray-500 mt-1">{data.settings.cafeName}</p>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => { setPassword(e.target.value); setLoginError(''); }}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                  className="w-full p-3.5 border-2 rounded-2xl text-sm focus:outline-none transition-colors pr-4 pl-12"
                  style={{
                    borderColor: loginError ? '#ef4444' : '#e5e7eb',
                    ['--tw-ring-color' as any]: data.settings.primaryColor
                  }}
                  placeholder="كلمة المرور"
                  autoFocus
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {loginError && (
                <p className="text-sm text-red-500 text-center font-medium">{loginError}</p>
              )}

              <button
                onClick={handleLogin}
                className="w-full py-3.5 rounded-2xl text-white font-bold text-base transition-opacity hover:opacity-90"
                style={{ backgroundColor: data.settings.primaryColor }}
              >
                دخول
              </button>

              <button
                onClick={handleBackToMenu}
                className="w-full py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                ← العودة للقائمة
              </button>
            </div>
          </div>
          <p className="text-center text-xs text-gray-400 mt-4">
            كلمة المرور الافتراضية: admin123
          </p>
        </div>
      </div>
    );
  }

  // Admin Panel
  if (view === 'admin') {
    return (
      <AdminPanel
        data={data}
        onSave={handleAdminSave}
        onBack={handleBackToMenu}
      />
    );
  }

  // Menu View (default)
  return (
    <MenuView
      data={data}
      onAdminClick={handleAdminClick}
    />
  );
}
