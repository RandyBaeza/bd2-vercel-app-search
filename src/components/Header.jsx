import { useAuth } from '../contexts/AuthContext';
import SearchBar from './SearchBar';

export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="bg-slate-800/80 backdrop-blur-lg border-b border-slate-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-500">
          SearchProducts
        </h1>
        <div className="flex-1 max-w-xl">
          <SearchBar />
        </div>
        <div className="flex items-center gap-3">
          {user && (
            <>
              <span className="text-slate-300 text-sm hidden sm:inline">{user.email}</span>
              <button
                onClick={logout}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition text-sm"
              >
                Salir
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}