import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  Chip,
  Avatar,
  Paper,
  LinearProgress,
} from '@mui/material';
import {
  Assignment,
  Group,
  CheckCircle,
  Schedule,
  TrendingUp,
} from '@mui/icons-material';
import { RootState, AppDispatch } from '../store/store';
import { fetchTeams } from '../store/slices/teamsSlice';
import { fetchTodos } from '../store/slices/todosSlice';

const Dashboard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { teams, loading: teamsLoading } = useSelector((state: RootState) => state.teams);
  const { todos, loading: todosLoading } = useSelector((state: RootState) => state.todos);

  useEffect(() => {
    dispatch(fetchTeams());
    dispatch(fetchTodos(undefined));
  }, [dispatch]);

  const stats = {
    totalTodos: todos.length,
    completedTodos: todos.filter(todo => todo.status === 'done').length,
    inProgressTodos: todos.filter(todo => todo.status === 'in_progress').length,
    overdueTodos: todos.filter(todo => 
      todo.dueDate && new Date(todo.dueDate) < new Date() && todo.status !== 'done'
    ).length,
  };

  const recentTodos = todos.slice(0, 5);
  const myTeams = teams.slice(0, 3);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'error';
      case 'high': return 'warning';
      case 'medium': return 'info';
      case 'low': return 'default';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'done': return 'success';
      case 'in_progress': return 'warning';
      case 'todo': return 'default';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Welcome back, {user?.firstName}!
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Here's what's happening with your teams and tasks.
      </Typography>

      <Grid container spacing={3}>
        {/* Stats Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Assignment color="primary" sx={{ mr: 2 }} />
                <Box>
                  <Typography variant="h4">{stats.totalTodos}</Typography>
                  <Typography color="text.secondary">Total Tasks</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <CheckCircle color="success" sx={{ mr: 2 }} />
                <Box>
                  <Typography variant="h4">{stats.completedTodos}</Typography>
                  <Typography color="text.secondary">Completed</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Schedule color="warning" sx={{ mr: 2 }} />
                <Box>
                  <Typography variant="h4">{stats.inProgressTodos}</Typography>
                  <Typography color="text.secondary">In Progress</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <TrendingUp color="error" sx={{ mr: 2 }} />
                <Box>
                  <Typography variant="h4">{stats.overdueTodos}</Typography>
                  <Typography color="text.secondary">Overdue</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Todos */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Tasks
              </Typography>
              {todosLoading ? (
                <LinearProgress />
              ) : recentTodos.length > 0 ? (
                <List>
                  {recentTodos.map((todo) => (
                    <ListItem key={todo.id} divider>
                      <ListItemText
                        primary={todo.title}
                        secondary={
                          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                            <Chip
                              label={todo.status}
                              size="small"
                              color={getStatusColor(todo.status) as any}
                            />
                            <Chip
                              label={todo.priority}
                              size="small"
                              color={getPriorityColor(todo.priority) as any}
                            />
                            {todo.assignee && (
                              <Chip
                                avatar={<Avatar sx={{ width: 20, height: 20 }}>
                                  {todo.assignee.firstName[0]}
                                </Avatar>}
                                label={`${todo.assignee.firstName} ${todo.assignee.lastName}`}
                                size="small"
                                variant="outlined"
                              />
                            )}
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography color="text.secondary">
                  No tasks yet. Create your first task!
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* My Teams */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                My Teams
              </Typography>
              {teamsLoading ? (
                <LinearProgress />
              ) : myTeams.length > 0 ? (
                <List>
                  {myTeams.map((team) => (
                    <ListItem key={team.id} divider>
                      <ListItemText
                        primary={team.name}
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              {team.description}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {team.members.length} members
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography color="text.secondary">
                  No teams yet. Join or create a team!
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Progress Overview */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Task Progress Overview
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Completed Tasks</Typography>
                  <Typography variant="body2">
                    {stats.completedTodos} / {stats.totalTodos}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={stats.totalTodos > 0 ? (stats.completedTodos / stats.totalTodos) * 100 : 0}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
              <Typography variant="body2" color="text.secondary">
                {stats.totalTodos > 0 
                  ? `${Math.round((stats.completedTodos / stats.totalTodos) * 100)}% of tasks completed`
                  : 'No tasks to track'
                }
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
