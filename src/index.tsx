import React from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from 'tanstack-query';

import { router } from 'routes';

import './index.css';

import 'i18n';
import 'api';

createRoot(document.querySelector<HTMLDivElement>('#root')!).render(
  <QueryClientProvider client={queryClient}>
    <RouterProvider router={router} />
  </QueryClientProvider>,
);
