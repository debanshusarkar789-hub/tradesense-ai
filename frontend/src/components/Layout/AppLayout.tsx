import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function AppLayout() {
  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <Sidebar />
      <main className="flex-1 flex flex-col" style={{ marginLeft: 256 }}>
        <Outlet />
      </main>
    </div>
  );
}
