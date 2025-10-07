import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { teamsApi } from '../../services/api';

interface ApiErrorResponse {
  response?: {
    data?: {
      message?: string;
    };
  };
}

export interface TeamMember {
  id: string;
  userId: string;
  role: string;
  isActive: boolean;
  joinedAt: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  code: string;
  isActive: boolean;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  members: TeamMember[];
}

export interface TeamsState {
  teams: Team[];
  currentTeam: Team | null;
  loading: boolean;
  error: string | null;
}

const initialState: TeamsState = {
  teams: [],
  currentTeam: null,
  loading: false,
  error: null,
};

export const fetchTeams = createAsyncThunk(
  'teams/fetchTeams',
  async (_, { rejectWithValue }) => {
    try {
      const response = await teamsApi.getTeams();
      return response;
    } catch (error) {
      const apiError = error as ApiErrorResponse;
      return rejectWithValue(apiError.response?.data?.message || 'Failed to fetch teams');
    }
  }
);

export const createTeam = createAsyncThunk(
  'teams/createTeam',
  async (teamData: { name: string; description?: string }, { rejectWithValue }) => {
    try {
      const response = await teamsApi.createTeam(teamData);
      return response;
    } catch (error) {
      const apiError = error as ApiErrorResponse;
      return rejectWithValue(apiError.response?.data?.message || 'Failed to create team');
    }
  }
);

export const joinTeam = createAsyncThunk(
  'teams/joinTeam',
  async (code: string, { rejectWithValue }) => {
    try {
      const response = await teamsApi.joinTeam(code);
      return response;
    } catch (error) {
      const apiError = error as ApiErrorResponse;
      return rejectWithValue(apiError.response?.data?.message || 'Failed to join team');
    }
  }
);

export const addMember = createAsyncThunk(
  'teams/addMember',
  async ({ teamId, email }: { teamId: string; email: string }, { rejectWithValue }) => {
    try {
      const response = await teamsApi.addMember(teamId, email);
      return response;
    } catch (error) {
      const apiError = error as ApiErrorResponse;
      return rejectWithValue(apiError.response?.data?.message || 'Failed to add member');
    }
  }
);

export const removeMember = createAsyncThunk(
  'teams/removeMember',
  async ({ teamId, memberId }: { teamId: string; memberId: string }, { rejectWithValue }) => {
    try {
      await teamsApi.removeMember(teamId, memberId);
      return { teamId, memberId };
    } catch (error) {
      const apiError = error as ApiErrorResponse;
      return rejectWithValue(apiError.response?.data?.message || 'Failed to remove member');
    }
  }
);

const teamsSlice = createSlice({
  name: 'teams',
  initialState,
  reducers: {
    setCurrentTeam: (state, action: PayloadAction<Team | null>) => {
      state.currentTeam = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateTeam: (state, action: PayloadAction<Team>) => {
      const index = state.teams.findIndex(team => team.id === action.payload.id);
      if (index !== -1) {
        state.teams[index] = action.payload;
      }
      if (state.currentTeam?.id === action.payload.id) {
        state.currentTeam = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Teams
      .addCase(fetchTeams.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTeams.fulfilled, (state, action) => {
        state.loading = false;
        state.teams = action.payload;
      })
      .addCase(fetchTeams.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Create Team
      .addCase(createTeam.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createTeam.fulfilled, (state, action) => {
        state.loading = false;
        state.teams.push(action.payload);
      })
      .addCase(createTeam.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Join Team
      .addCase(joinTeam.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(joinTeam.fulfilled, (state, action) => {
        state.loading = false;
        const existingIndex = state.teams.findIndex(team => team.id === action.payload.id);
        if (existingIndex === -1) {
          state.teams.push(action.payload);
        }
      })
      .addCase(joinTeam.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Add Member
      .addCase(addMember.fulfilled, (state, action) => {
        const team = state.teams.find(team => team.id === action.payload.teamId);
        if (team) {
          team.members.push(action.payload);
        }
        if (state.currentTeam?.id === action.payload.teamId) {
          state.currentTeam!.members.push(action.payload);
        }
      })
      // Remove Member
      .addCase(removeMember.fulfilled, (state, action) => {
        const team = state.teams.find(team => team.id === action.payload.teamId);
        if (team) {
          team.members = team.members.filter(member => member.id !== action.payload.memberId);
        }
        if (state.currentTeam?.id === action.payload.teamId) {
          state.currentTeam!.members = state.currentTeam!.members.filter(
            member => member.id !== action.payload.memberId
          );
        }
      });
  },
});

export const { setCurrentTeam, clearError, updateTeam } = teamsSlice.actions;
export default teamsSlice.reducer;
