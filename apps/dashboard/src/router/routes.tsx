import { createBrowserRouter, Navigate } from 'react-router-dom';

import { AppLayout } from '@/components/layout/AppLayout';
import { ProjectEntry } from '@/features/projects/components/ProjectEntry';
import { ProjectRouteGuard } from '@/features/projects/components/ProjectRouteGuard';
import { Dashboard } from '@/pages/Dashboard';
import { EventsPage } from '@/pages/Events';
import { LoginPage } from '@/pages/LoginPage';
import { SignupPage } from '@/pages/SignupPage';
import { WriteKeysPage } from '@/pages/WriteKeys';
import { PageNotFound } from '@/pages/PageNotFound';

import ProtectedRoute from './ProtectedRoute';
import RootLayout from './RootLayout';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/signup',
        element: <SignupPage />,
      },
      {
        element: (
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        ),
        children: [
          {
            index: true,
            element: <ProjectEntry section="dashboard" />,
          },
          {
            path: 'dashboard',
            element: <ProjectEntry section="dashboard" />,
          },
          {
            path: 'events',
            element: <ProjectEntry section="events" />,
          },
          {
            path: 'write-keys',
            element: <ProjectEntry section="write-keys" />,
          },
        ],
      },
      {
        path: 'projects/:projectId',
        element: (
          <ProtectedRoute>
            <ProjectRouteGuard />
          </ProtectedRoute>
        ),
        children: [
          {
            element: <AppLayout />,
            children: [
              {
                index: true,
                element: <Navigate to="dashboard" replace />,
              },
              {
                path: 'dashboard',
                element: <Dashboard />,
              },
              {
                path: 'events',
                element: <EventsPage />,
              },
              {
                path: 'write-keys',
                element: <WriteKeysPage />,
              },
            ],
          },
        ],
      },
      {
        path: '*',
        element: <PageNotFound />,
      },
    ],
  },
]);
