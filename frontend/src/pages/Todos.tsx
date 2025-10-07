import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  Checkbox,
  Divider,
  Paper,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Schedule,
  Person,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { RootState, AppDispatch } from '../store/store';
import { fetchTodos, fetchTeamTodos, createTodo, updateTodo, deleteTodo } from '../store/slices/todosSlice';
import { fetchTeams } from '../store/slices/teamsSlice';

const Todos: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { todos, loading } = useSelector((state: RootState) => state.todos);
  const { teams } = useSelector((state: RootState) => state.teams);
  const { user } = useSelector((state: RootState) => state.auth);

  // State for dialogs and forms
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState<any>(null);
  const [selectedTeam, setSelectedTeam] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterAssignee, setFilterAssignee] = useState<string>('all');

  // Form states
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
    dueDate: null as Date | null,
    assigneeId: '',
    teamId: '',
  });

  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    status: 'todo' as 'todo' | 'in_progress' | 'done' | 'cancelled',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
    dueDate: null as Date | null,
    assigneeId: '',
  });

  useEffect(() => {
    dispatch(fetchTeams());
    dispatch(fetchTodos(undefined));
  }, [dispatch]);

  useEffect(() => {
    if (selectedTeam) {
      dispatch(fetchTeamTodos(selectedTeam));
    }
  }, [selectedTeam, dispatch]);

  // Filter todos based on status and assignee
  const filteredTodos = todos.filter(todo => {
    const statusMatch = filterStatus === 'all' || todo.status === filterStatus;
    const assigneeMatch = filterAssignee === 'all' || 
      (filterAssignee === 'unassigned' && !todo.assigneeId) ||
      (filterAssignee === 'assigned' && todo.assigneeId) ||
      todo.assigneeId === filterAssignee;
    
    return statusMatch && assigneeMatch;
  });

  // Get team members for assignment
  const getTeamMembers = (teamId: string) => {
    const team = teams.find(t => t.id === teamId);
    return team?.members || [];
  };

  // Get all unique assignees from todos
  const getAllAssignees = () => {
    const assignees = new Map();
    todos.forEach(todo => {
      if (todo.assignee && todo.assigneeId) {
        assignees.set(todo.assigneeId, {
          id: todo.assigneeId,
          name: `${todo.assignee.firstName} ${todo.assignee.lastName}`,
          email: todo.assignee.email
        });
      }
    });
    return Array.from(assignees.values());
  };

  // Check if a todo can be marked as done
  const canMarkAsDone = (todo: any) => {
    // Can't mark as done if cancelled
    if (todo.status === 'cancelled') {
      return false;
    }
    
    // Can only mark as done if current user is assigned to the todo
    if (!user || !todo.assigneeId) {
      return false;
    }
    
    // Check if current user is the assignee
    return user.id === todo.assigneeId;
  };

  // Check if a todo can be reverted from done to todo
  const canRevertFromDone = (todo: any) => {
    // Can only revert if currently done and user is the assignee
    if (todo.status !== 'done') {
      return false;
    }
    
    if (!user || !todo.assigneeId) {
      return false;
    }
    
    return user.id === todo.assigneeId;
  };

  // Combined function to check if user can interact with the todo
  const canInteractWithTodo = (todo: any) => {
    // Always disable cancelled todos
    if (todo.status === 'cancelled') {
      return false;
    }
    
    // If user is not loaded, disable all interactions
    if (!user) {
      return false;
    }
    
    // Only allow interaction if user is assigned to the todo
    if (!todo.assigneeId) {
      return false;
    }
    
    // Check if current user is the assignee
    return user.id === todo.assigneeId;
  };

  // Get priority color
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'error';
      case 'high': return 'warning';
      case 'medium': return 'info';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'done': return 'success';
      case 'in_progress': return 'warning';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  // Handlers
  const handleCreateTodo = () => {
    if (createForm.title.trim() && createForm.teamId) {
      dispatch(createTodo({
        ...createForm,
        dueDate: createForm.dueDate?.toISOString(),
      }));
      setCreateDialogOpen(false);
      setCreateForm({
        title: '',
        description: '',
        priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
        dueDate: null,
        assigneeId: '',
        teamId: '',
      });
    }
  };

  const handleEditTodo = () => {
    if (selectedTodo && editForm.title.trim()) {
      dispatch(updateTodo({
        id: selectedTodo.id,
        ...editForm,
        dueDate: editForm.dueDate?.toISOString(),
      }));
      setEditDialogOpen(false);
      setSelectedTodo(null);
    }
  };

  const handleDeleteTodo = (todoId: string) => {
    if (window.confirm('Are you sure you want to delete this todo?')) {
      dispatch(deleteTodo(todoId));
    }
  };

  const handleStatusChange = (todoId: string, newStatus: 'todo' | 'in_progress' | 'done' | 'cancelled') => {
    dispatch(updateTodo({ id: todoId, status: newStatus }));
  };

  const openEditDialog = (todo: any) => {
    setSelectedTodo(todo);
    setEditForm({
      title: todo.title,
      description: todo.description || '',
      status: todo.status,
      priority: todo.priority,
      dueDate: todo.dueDate ? new Date(todo.dueDate) : null,
      assigneeId: todo.assigneeId || '',
    });
    setEditDialogOpen(true);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h4" component="h1">
            Todos
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setCreateDialogOpen(true)}
            sx={{ borderRadius: 2 }}
          >
            Add Todo
          </Button>
        </Box>

        {/* Filters */}
        <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth>
                <InputLabel>Team</InputLabel>
                <Select
                  value={selectedTeam}
                  onChange={(e) => setSelectedTeam(e.target.value)}
                  label="Team"
                >
                  <MenuItem value="">All Teams</MenuItem>
                  {teams.map((team) => (
                    <MenuItem key={team.id} value={team.id}>
                      {team.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  label="Status"
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="todo">To Do</MenuItem>
                  <MenuItem value="in_progress">In Progress</MenuItem>
                  <MenuItem value="done">Done</MenuItem>
                  <MenuItem value="cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth>
                <InputLabel>Assignee</InputLabel>
                <Select
                  value={filterAssignee}
                  onChange={(e) => setFilterAssignee(e.target.value)}
                  label="Assignee"
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="assigned">Assigned</MenuItem>
                  <MenuItem value="unassigned">Unassigned</MenuItem>
                  {getAllAssignees().map((assignee) => (
                    <MenuItem key={assignee.id} value={assignee.id}>
                      {assignee.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={3}>
              <Typography variant="body2" color="text.secondary">
                {filteredTodos.length} todo{filteredTodos.length !== 1 ? 's' : ''}
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        {/* Todos List */}
        <Grid container spacing={2}>
          {filteredTodos.map((todo) => (
            <Grid item xs={12} sm={6} md={4} key={todo.id}>
              <Card 
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  borderRadius: 2,
                  border: todo.status === 'done' ? '1px solid #4caf50' : '1px solid #e0e0e0',
                  opacity: todo.status === 'done' ? 0.8 : 1,
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  {/* Todo Header */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="h6" component="h3" sx={{ flexGrow: 1, mr: 1 }}>
                      {todo.title}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton
                        size="small"
                        onClick={() => openEditDialog(todo)}
                        color="primary"
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteTodo(todo.id)}
                        color="error"
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>

                  {/* Description */}
                  {todo.description && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {todo.description}
                    </Typography>
                  )}

                  {/* Status and Priority */}
                  <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                    <Chip
                      label={todo.status.replace('_', ' ').toUpperCase()}
                      color={getStatusColor(todo.status) as any}
                      size="small"
                    />
                    <Chip
                      label={todo.priority.toUpperCase()}
                      color={getPriorityColor(todo.priority) as any}
                      size="small"
                    />
                  </Box>

                  {/* Due Date */}
                  {todo.dueDate && (
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Schedule fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {new Date(todo.dueDate).toLocaleDateString()}
                      </Typography>
                    </Box>
                  )}

                  {/* Assignee */}
                  {todo.assignee && (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Person fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {todo.assignee.firstName} {todo.assignee.lastName}
                      </Typography>
                    </Box>
                  )}
                </CardContent>

                {/* Quick Actions */}
                <Box sx={{ p: 2, pt: 0 }}>
                  <Divider sx={{ mb: 1 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Checkbox
                      checked={todo.status === 'done'}
                      disabled={!canInteractWithTodo(todo)}
                      onChange={(e) => handleStatusChange(todo.id, e.target.checked ? 'done' : 'todo')}
                      color="success"
                    />
                    <Typography 
                      variant="caption" 
                      color={canInteractWithTodo(todo) ? 'text.secondary' : 'text.disabled'}
                    >
                      {todo.status === 'done' ? 
                        (canRevertFromDone(todo) ? 'Revert to todo' : 'Completed') :
                       todo.status === 'cancelled' ? 'Cancelled' :
                       !todo.assigneeId ? 'Not assigned' :
                       user?.id === todo.assigneeId ? 'Mark as done' : 
                       'Assigned to someone else'}
                    </Typography>
                  </Box>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Empty State */}
        {filteredTodos.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No todos found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {filterStatus === 'all' && filterAssignee === 'all'
                ? 'Create your first todo to get started'
                : `No todos match the current filters`
              }
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setCreateDialogOpen(true)}
            >
              Add Todo
            </Button>
          </Box>
        )}

        {/* Create Todo Dialog */}
        <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Create New Todo</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Title"
                  value={createForm.title}
                  onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  multiline
                  rows={3}
                  value={createForm.description}
                  onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Priority</InputLabel>
                  <Select
                    value={createForm.priority}
                    onChange={(e) => setCreateForm({ ...createForm, priority: e.target.value as 'low' | 'medium' | 'high' | 'urgent' })}
                    label="Priority"
                  >
                    <MenuItem value="low">Low</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="high">High</MenuItem>
                    <MenuItem value="urgent">Urgent</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Team</InputLabel>
                  <Select
                    value={createForm.teamId}
                    onChange={(e) => setCreateForm({ ...createForm, teamId: e.target.value })}
                    label="Team"
                    required
                  >
                    {teams.map((team) => (
                      <MenuItem key={team.id} value={team.id}>
                        {team.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <DatePicker
                  label="Due Date"
                  value={createForm.dueDate}
                  onChange={(date) => setCreateForm({ ...createForm, dueDate: date })}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Assignee</InputLabel>
                  <Select
                    value={createForm.assigneeId}
                    onChange={(e) => setCreateForm({ ...createForm, assigneeId: e.target.value })}
                    label="Assignee"
                  >
                    <MenuItem value="">Unassigned</MenuItem>
                    {createForm.teamId && getTeamMembers(createForm.teamId).map((member) => (
                      <MenuItem key={member.id} value={member.userId}>
                        {member.user.firstName} {member.user.lastName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateTodo} variant="contained">
              Create
            </Button>
          </DialogActions>
        </Dialog>

        {/* Edit Todo Dialog */}
        <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Edit Todo</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Title"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  multiline
                  rows={3}
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value as 'todo' | 'in_progress' | 'done' | 'cancelled' })}
                    label="Status"
                  >
                    <MenuItem value="todo">To Do</MenuItem>
                    <MenuItem value="in_progress">In Progress</MenuItem>
                    <MenuItem value="done">Done</MenuItem>
                    <MenuItem value="cancelled">Cancelled</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Priority</InputLabel>
                  <Select
                    value={editForm.priority}
                    onChange={(e) => setEditForm({ ...editForm, priority: e.target.value as 'low' | 'medium' | 'high' | 'urgent' })}
                    label="Priority"
                  >
                    <MenuItem value="low">Low</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="high">High</MenuItem>
                    <MenuItem value="urgent">Urgent</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <DatePicker
                  label="Due Date"
                  value={editForm.dueDate}
                  onChange={(date) => setEditForm({ ...editForm, dueDate: date })}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleEditTodo} variant="contained">
              Save
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default Todos;