import { Link, useLocation, useNavigate } from 'react-router-dom';

const NAV_LINKS = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/properties', label: 'Properties' },
  { path: '/transactions', label: 'Transactions' },
  { path: '/reports', label: 'Reports' },
];

export default function NavBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  const userName = user ? JSON.parse(user).name || 'User' : '';
  const isLoggedIn = !!token;
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  if (isAuthPage) return null;

  return (
    <nav className="glass-nav fixed top-0 left-0 right-0 z-50 h-14">
      <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-1">
            <span className="text-base font-bold font-sans text-primary-500 tracking-tight">STR</span>
            <span className="text-sm font-normal text-text-secondary">Bookkeeper</span>
          </Link>

          {isLoggedIn && (
            <div className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((link) => {
                const isActive = location.pathname.startsWith(link.path);
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`px-3 py-2 text-sm font-medium font-sans transition-colors duration-150 ${
                      isActive
                        ? 'text-primary-500 border-b-2 border-primary-500'
                        : 'text-text-secondary hover:text-primary-500'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {!isLoggedIn ? (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-semibold font-sans text-primary-500 hover:text-primary-600 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 text-sm font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 transition-all duration-150"
              >
                Try Free
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-text-secondary font-sans hidden sm:block">
                {userName}
              </span>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 text-xs font-medium text-text-secondary hover:text-semantic-expense transition-colors font-sans"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
