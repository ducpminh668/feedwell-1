import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { configureStore } from '@reduxjs/toolkit';
import '@testing-library/jest-dom';

// Mock axios to avoid ES module issues
jest.mock('axios', () => ({
  create: jest.fn(() => ({
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  })),
}));

import Login from './Login';

const theme = createTheme();

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      auth: (state = { user: null, token: null, isAuthenticated: false, loading: false, error: null }, action) => state,
    },
    preloadedState: {
      auth: {
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      },
    },
  });
};

const renderWithProviders = (component: React.ReactElement, store = createMockStore()) => {
  return render(
    <Provider store={store}>
      <BrowserRouter>
        <ThemeProvider theme={theme}>
          {component}
        </ThemeProvider>
      </BrowserRouter>
    </Provider>
  );
};

describe('Login', () => {
  it('renders login form', () => {
    renderWithProviders(<Login />);
    
    expect(screen.getByText('Welcome to Feedwell')).toBeInTheDocument();
    expect(screen.getByLabelText('Email Address')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeInTheDocument();
  });

  it('shows demo credentials', () => {
    renderWithProviders(<Login />);
    
    expect(screen.getByText('Demo Credentials')).toBeInTheDocument();
    expect(screen.getByText('admin@feedwell.com / admin123')).toBeInTheDocument();
  });

  it('handles form input changes', () => {
    renderWithProviders(<Login />);
    
    const emailInput = screen.getByLabelText('Email Address');
    const passwordInput = screen.getByLabelText('Password');
    
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    
    expect(emailInput).toHaveValue('test@example.com');
    expect(passwordInput).toHaveValue('password123');
  });

  it('handles demo login button click', () => {
    renderWithProviders(<Login />);
    
    const demoButton = screen.getByRole('button', { name: 'Demo Login (Admin)' });
    fireEvent.click(demoButton);
    
    expect(screen.getByLabelText('Email Address')).toHaveValue('admin@feedwell.com');
    expect(screen.getByLabelText('Password')).toHaveValue('admin123');
  });

  it('shows loading state', () => {
    const store = createMockStore({
      auth: {
        loading: true,
      },
    });
    
    renderWithProviders(<Login />, store);
    
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('shows error message', () => {
    const store = createMockStore({
      auth: {
        error: 'Invalid credentials',
      },
    });
    
    renderWithProviders(<Login />, store);
    
    expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
  });
});
