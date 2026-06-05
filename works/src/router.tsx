import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import type { ReactNode } from 'react';
import App from './App';
import DashboardPage from './pages/DashboardPage';
import DataExtractPage from './pages/DataExtractPage';
import EmailPage from './pages/EmailPage';
import SchedulePage from './pages/SchedulePage';

// 共通レイアウトで各ページをラップするルート定義
const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'extract', element: <DataExtractPage /> },
      { path: 'email', element: <EmailPage /> },
      { path: 'schedule', element: <SchedulePage /> },
    ],
  },
]);

export function AppRouter({ children }: { children?: ReactNode }) {
  return <RouterProvider router={router}>{children}</RouterProvider>;
}

