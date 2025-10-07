import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { todosApi } from '../../services/api';

interface ApiErrorResponse {
  response?: {
    data?: {
      message?: string;
    };
  };
}

export interface Todo {
  id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'done' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string;
  assigneeId?: string;
  createdById: string;
  teamId: string;
  createdAt: string;
  updatedAt: string;
  assignee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  team?: {
    id: string;
    name: string;
  };
}

export interface TodosState {
  todos: Todo[];
  currentTeamTodos: Todo[];
  loading: boolean;
  error: string | null;
}

const initialState: TodosState = {
  todos: [],
  currentTeamTodos: [],
  loading: false,
  error: null,
};

export const fetchTodos = createAsyncThunk(
  'todos/fetchTodos',
  async (teamId: string | undefined = undefined, { rejectWithValue }) => {
    try {
      const response = await todosApi.getTodos(teamId);
      return response;
    } catch (error) {
      const apiError = error as ApiErrorResponse;
      return rejectWithValue(apiError.response?.data?.message || 'Failed to fetch todos');
    }
  }
);

export const fetchTeamTodos = createAsyncThunk(
  'todos/fetchTeamTodos',
  async (teamId: string, { rejectWithValue }) => {
    try {
      const response = await todosApi.getTeamTodos(teamId);
      return response;
    } catch (error) {
      const apiError = error as ApiErrorResponse;
      return rejectWithValue(apiError.response?.data?.message || 'Failed to fetch team todos');
    }
  }
);

export const createTodo = createAsyncThunk(
  'todos/createTodo',
  async (todoData: {
    title: string;
    description?: string;
    priority?: 'low' | 'medium' | 'high' | 'urgent';
    dueDate?: string;
    assigneeId?: string;
    teamId: string;
  }, { rejectWithValue }) => {
    try {
      const response = await todosApi.createTodo(todoData);
      return response;
    } catch (error) {
      const apiError = error as ApiErrorResponse;
      return rejectWithValue(apiError.response?.data?.message || 'Failed to create todo');
    }
  }
);

export const updateTodo = createAsyncThunk(
  'todos/updateTodo',
  async ({ id, ...updateData }: { id: string } & Partial<Todo>, { rejectWithValue }) => {
    try {
      const response = await todosApi.updateTodo(id, updateData);
      return response;
    } catch (error) {
      const apiError = error as ApiErrorResponse;
      return rejectWithValue(apiError.response?.data?.message || 'Failed to update todo');
    }
  }
);

export const deleteTodo = createAsyncThunk(
  'todos/deleteTodo',
  async (id: string, { rejectWithValue }) => {
    try {
      await todosApi.deleteTodo(id);
      return id;
    } catch (error) {
      const apiError = error as ApiErrorResponse;
      return rejectWithValue(apiError.response?.data?.message || 'Failed to delete todo');
    }
  }
);

export const assignTodo = createAsyncThunk(
  'todos/assignTodo',
  async ({ id, assigneeId }: { id: string; assigneeId?: string }, { rejectWithValue }) => {
    try {
      const response = await todosApi.assignTodo(id, assigneeId);
      return response;
    } catch (error) {
      const apiError = error as ApiErrorResponse;
      return rejectWithValue(apiError.response?.data?.message || 'Failed to assign todo');
    }
  }
);

const todosSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    addTodo: (state, action: PayloadAction<Todo>) => {
      state.todos.unshift(action.payload);
      if (action.payload.teamId === state.currentTeamTodos[0]?.teamId) {
        state.currentTeamTodos.unshift(action.payload);
      }
    },
    updateTodoInState: (state, action: PayloadAction<Todo>) => {
      const index = state.todos.findIndex(todo => todo.id === action.payload.id);
      if (index !== -1) {
        state.todos[index] = action.payload;
      }
      const teamIndex = state.currentTeamTodos.findIndex(todo => todo.id === action.payload.id);
      if (teamIndex !== -1) {
        state.currentTeamTodos[teamIndex] = action.payload;
      }
    },
    removeTodo: (state, action: PayloadAction<string>) => {
      state.todos = state.todos.filter(todo => todo.id !== action.payload);
      state.currentTeamTodos = state.currentTeamTodos.filter(todo => todo.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Todos
      .addCase(fetchTodos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.loading = false;
        state.todos = action.payload;
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch Team Todos
      .addCase(fetchTeamTodos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTeamTodos.fulfilled, (state, action) => {
        state.loading = false;
        state.currentTeamTodos = action.payload;
      })
      .addCase(fetchTeamTodos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Create Todo
      .addCase(createTodo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createTodo.fulfilled, (state, action) => {
        state.loading = false;
        state.todos.unshift(action.payload);
        state.currentTeamTodos.unshift(action.payload);
      })
      .addCase(createTodo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Update Todo
      .addCase(updateTodo.fulfilled, (state, action) => {
        const index = state.todos.findIndex(todo => todo.id === action.payload.id);
        if (index !== -1) {
          state.todos[index] = action.payload;
        }
        const teamIndex = state.currentTeamTodos.findIndex(todo => todo.id === action.payload.id);
        if (teamIndex !== -1) {
          state.currentTeamTodos[teamIndex] = action.payload;
        }
      })
      // Delete Todo
      .addCase(deleteTodo.fulfilled, (state, action) => {
        state.todos = state.todos.filter(todo => todo.id !== action.payload);
        state.currentTeamTodos = state.currentTeamTodos.filter(todo => todo.id !== action.payload);
      })
      // Assign Todo
      .addCase(assignTodo.fulfilled, (state, action) => {
        const index = state.todos.findIndex(todo => todo.id === action.payload.id);
        if (index !== -1) {
          state.todos[index] = action.payload;
        }
        const teamIndex = state.currentTeamTodos.findIndex(todo => todo.id === action.payload.id);
        if (teamIndex !== -1) {
          state.currentTeamTodos[teamIndex] = action.payload;
        }
      });
  },
});

export const { clearError, addTodo, updateTodoInState, removeTodo } = todosSlice.actions;
export default todosSlice.reducer;
