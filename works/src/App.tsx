import { Outlet, useLocation, Link } from 'react-router-dom';
import './App.css';

// 共通レイアウトコンポーネント
function App() {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'ダッシュボード' },
    { path: '/extract', label: 'データ抽出' },
    { path: '/email', label: 'メール生成' },
    { path: '/schedule', label: 'スケジュール' },
  ];

  return (
    <div className="app-root">
      <header className="app-header">
        <h1 className="app-title">業務効率化AIアシスタント</h1>
      </header>

      <main className="app-main">
        <Outlet />
      </main>

      <nav className="bottom-nav">
        {navItems.map((item) => {
          const active = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
          return (
            <Link key={item.path} to={item.path} className={active ? 'nav-item active' : 'nav-item'}>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export default App;
