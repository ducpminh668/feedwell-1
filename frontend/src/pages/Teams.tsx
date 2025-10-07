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
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Avatar,
  Alert,
  CircularProgress,
  Grid,
} from '@mui/material';
import {
  Add,
  Group,
  PersonAdd,
  PersonRemove,
  ContentCopy,
  CheckCircle,
} from '@mui/icons-material';
import { RootState, AppDispatch } from '../store/store';
import { fetchTeams, createTeam, joinTeam, addMember, removeMember, Team, TeamMember } from '../store/slices/teamsSlice';
import { addNotification } from '../store/slices/uiSlice';

const Teams: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { teams, loading, error } = useSelector((state: RootState) => state.teams);
  const { user } = useSelector((state: RootState) => state.auth);

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [joinDialogOpen, setJoinDialogOpen] = useState(false);
  const [addMemberDialogOpen, setAddMemberDialogOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const [createForm, setCreateForm] = useState({
    name: '',
    description: '',
  });

  const [joinForm, setJoinForm] = useState({
    code: '',
  });

  const [addMemberForm, setAddMemberForm] = useState({
    email: '',
  });

  useEffect(() => {
    dispatch(fetchTeams());
  }, [dispatch]);

  const handleCreateTeam = () => {
    if (createForm.name.trim()) {
      dispatch(createTeam(createForm));
      setCreateDialogOpen(false);
      setCreateForm({ name: '', description: '' });
    }
  };

  const handleJoinTeam = () => {
    if (joinForm.code.trim()) {
      dispatch(joinTeam(joinForm.code));
      setJoinDialogOpen(false);
      setJoinForm({ code: '' });
    }
  };

  const handleAddMember = () => {
    if (addMemberForm.email.trim() && selectedTeam) {
      dispatch(addMember({ teamId: selectedTeam.id, email: addMemberForm.email }));
      setAddMemberDialogOpen(false);
      setAddMemberForm({ email: '' });
      setSelectedTeam(null);
    }
  };

  const handleRemoveMember = (teamId: string, memberId: string) => {
    dispatch(removeMember({ teamId, memberId }));
  };

  const copyTeamCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    dispatch(addNotification({
      message: 'Team code copied to clipboard!',
      type: 'success',
    }));
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const isAdmin = (team: Team): boolean => {
    return team.members?.some((member: TeamMember) => 
      member.userId === user?.id && member.role === 'admin'
    ) || false;
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Teams</Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<Group />}
            onClick={() => setJoinDialogOpen(true)}
            sx={{ mr: 2 }}
          >
            Join Team
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setCreateDialogOpen(true)}
          >
            Create Team
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {teams.map((team) => (
            <Grid item xs={12} md={6} lg={4} key={team.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                    <Typography variant="h6">{team.name}</Typography>
                    {isAdmin(team) && (
                      <Chip label="Admin" size="small" color="primary" />
                    )}
                  </Box>
                  
                  {team.description && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {team.description}
                    </Typography>
                  )}

                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
                      Team Code:
                    </Typography>
                    <Chip
                      label={team.code}
                      size="small"
                      onClick={() => copyTeamCode(team.code)}
                      icon={copiedCode === team.code ? <CheckCircle /> : <ContentCopy />}
                      color={copiedCode === team.code ? 'success' : 'default'}
                    />
                  </Box>

                  <Typography variant="subtitle2" gutterBottom>
                    Members ({team.members?.length || 0})
                  </Typography>
                  
                  <List dense>
                    {team.members?.slice(0, 3).map((member: TeamMember) => (
                      <ListItem key={member.id}>
                        <Avatar sx={{ width: 32, height: 32, mr: 2 }}>
                          {member.user.firstName[0]}{member.user.lastName[0]}
                        </Avatar>
                        <ListItemText
                          primary={`${member.user.firstName} ${member.user.lastName}`}
                          secondary={member.role}
                        />
                        {isAdmin(team) && member.userId !== user?.id && (
                          <ListItemSecondaryAction>
                            <IconButton
                              edge="end"
                              onClick={() => handleRemoveMember(team.id, member.id)}
                              size="small"
                            >
                              <PersonRemove />
                            </IconButton>
                          </ListItemSecondaryAction>
                        )}
                      </ListItem>
                    ))}
                    {team.members?.length > 3 && (
                      <ListItem>
                        <Typography variant="body2" color="text.secondary">
                          +{team.members.length - 3} more members
                        </Typography>
                      </ListItem>
                    )}
                  </List>

                  {isAdmin(team) && (
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<PersonAdd />}
                      onClick={() => {
                        setSelectedTeam(team);
                        setAddMemberDialogOpen(true);
                      }}
                      sx={{ mt: 2 }}
                    >
                      Add Member
                    </Button>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create Team Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Team</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Team Name"
            fullWidth
            variant="outlined"
            value={createForm.name}
            onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Description (Optional)"
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            value={createForm.description}
            onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleCreateTeam} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>

      {/* Join Team Dialog */}
      <Dialog open={joinDialogOpen} onClose={() => setJoinDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Join Team</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Team Code"
            fullWidth
            variant="outlined"
            value={joinForm.code}
            onChange={(e) => setJoinForm({ ...joinForm, code: e.target.value })}
            placeholder="Enter team code"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setJoinDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleJoinTeam} variant="contained">Join</Button>
        </DialogActions>
      </Dialog>

      {/* Add Member Dialog */}
      <Dialog open={addMemberDialogOpen} onClose={() => setAddMemberDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Team Member</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Email Address"
            fullWidth
            variant="outlined"
            value={addMemberForm.email}
            onChange={(e) => setAddMemberForm({ ...addMemberForm, email: e.target.value })}
            placeholder="Enter member's email address"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddMemberDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAddMember} variant="contained">Add Member</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Teams;
