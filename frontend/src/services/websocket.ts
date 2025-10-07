import { io, Socket } from 'socket.io-client';
import {
  TodoCreatedEvent,
  TodoUpdatedEvent,
  TodoDeletedEvent,
  TodoAssignedEvent,
  MemberAddedEvent,
  MemberRemovedEvent,
} from '../types';

class WebSocketService {
  private socket: Socket | null = null;
  private token: string | null = null;

  connect(token: string) {
    this.token = token;
    this.socket = io(process.env.REACT_APP_WS_URL || 'ws://localhost:3001', {
      auth: {
        token,
      },
    });

    this.socket.on('connect', () => {
      // Connected to WebSocket server
    });

    this.socket.on('disconnect', () => {
      // Disconnected from WebSocket server
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinTeam(teamId: string) {
    if (this.socket) {
      this.socket.emit('join_team', { teamId });
    }
  }

  leaveTeam(teamId: string) {
    if (this.socket) {
      this.socket.emit('leave_team', { teamId });
    }
  }

  onTodoCreated(callback: (data: TodoCreatedEvent) => void) {
    if (this.socket) {
      this.socket.on('todo_created', callback);
    }
  }

  onTodoUpdated(callback: (data: TodoUpdatedEvent) => void) {
    if (this.socket) {
      this.socket.on('todo_updated', callback);
    }
  }

  onTodoDeleted(callback: (data: TodoDeletedEvent) => void) {
    if (this.socket) {
      this.socket.on('todo_deleted', callback);
    }
  }

  onTodoAssigned(callback: (data: TodoAssignedEvent) => void) {
    if (this.socket) {
      this.socket.on('todo_assigned', callback);
    }
  }

  onMemberAdded(callback: (data: MemberAddedEvent) => void) {
    if (this.socket) {
      this.socket.on('member_added', callback);
    }
  }

  onMemberRemoved(callback: (data: MemberRemovedEvent) => void) {
    if (this.socket) {
      this.socket.on('member_removed', callback);
    }
  }

  removeAllListeners() {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
  }

  getSocket() {
    return this.socket;
  }
}

export const webSocketService = new WebSocketService();
export default webSocketService;
