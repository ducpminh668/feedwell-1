import React from 'react';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { configureStore } from '@reduxjs/toolkit';
import '@testing-library/jest-dom';

// Mock the API service
jest.mock('../../services/api', () => ({
  authApi: {
    login: jest.fn(),
    register: jest.fn(),
    getProfile: jest.fn(),
  },
  teamsApi: {
    getTeams: jest.fn(),
    createTeam: jest.fn(),
    getTeam: jest.fn(),
    joinTeam: jest.fn(),
    addMember: jest.fn(),
    removeMember: jest.fn(),
  },
  todosApi: {
    getTodos: jest.fn(),
    getTeamTodos: jest.fn(),
    getTodo: jest.fn(),
    createTodo: jest.fn(),
    updateTodo: jest.fn(),
    deleteTodo: jest.fn(),
    assignTodo: jest.fn(),
  },
  aiApi: {
    prioritizeTask: jest.fn(),
    analyzeWorkload: jest.fn(),
  },
}));

// Mock WebSocket service
jest.mock('../../services/websocket', () => ({
  webSocketService: {
    connect: jest.fn(),
    disconnect: jest.fn(),
    joinTeam: jest.fn(),
    leaveTeam: jest.fn(),
    onTodoCreated: jest.fn(),
    onTodoUpdated: jest.fn(),
    onTodoDeleted: jest.fn(),
    onTodoAssigned: jest.fn(),
    onMemberAdded: jest.fn(),
    onMemberRemoved: jest.fn(),
    removeAllListeners: jest.fn(),
    getSocket: jest.fn(),
  },
}));

import Layout from './Layout';
import authReducer from '../../store/slices/authSlice';
import teamsReducer from '../../store/slices/teamsSlice';
import todosReducer from '../../store/slices/todosSlice';
import uiReducer from '../../store/slices/uiSlice';

const theme = createTheme();

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      auth: authReducer,
      teams: teamsReducer,
      todos: todosReducer,
      ui: uiReducer,
    },
    preloadedState: {
      auth: {
        user: {
          id: '1',
          email: 'test@example.com',
          firstName: 'Test',
          lastName: 'User',
        },
        token: 'mock-token',
        isAuthenticated: true,
        loading: false,
        error: null,
      },
      teams: {
        teams: [],
        currentTeam: null,
        loading: false,
        error: null,
      },
      todos: {
        todos: [],
        currentTeamTodos: [],
        loading: false,
        error: null,
      },
      ui: {
        sidebarOpen: true,
        theme: 'light',
        notifications: [],
      },
      ...initialState,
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

describe('Layout', () => {
  it('renders the layout with navigation', () => {
    renderWithProviders(<Layout><div>Test Content</div></Layout>);
    
    expect(screen.getAllByText('Feedwell')[0]).toBeInTheDocument();
    expect(screen.getByText('Team Todo Management')).toBeInTheDocument();
    expect(screen.getAllByText('Dashboard')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Teams')[0]).toBeInTheDocument();
    expect(screen.getByText('Todos')).toBeInTheDocument();
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('displays user avatar and profile menu', () => {
    renderWithProviders(<Layout><div>Test Content</div></Layout>);
    
    expect(screen.getByText('TU')).toBeInTheDocument(); // User initials
  });

  it('renders navigation items', () => {
    renderWithProviders(<Layout><div>Test Content</div></Layout>);
    
    expect(screen.getAllByText('Dashboard')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Teams')[0]).toBeInTheDocument();
    expect(screen.getByText('Todos')).toBeInTheDocument();
    expect(screen.getByText('Profile')).toBeInTheDocument();
  });
});
