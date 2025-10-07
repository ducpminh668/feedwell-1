import {
  WebSocketGateway as WSGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';

interface AuthenticatedSocket extends Socket {
  user?: any;
}

@WSGateway({
  cors: {
    origin: ['http://localhost:3000', 'http://frontend:3000'],
    credentials: true,
  },
})
export class WebSocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedUsers = new Map<string, string>(); // socketId -> userId

  constructor(
    private jwtService: JwtService,
    private usersService: UsersService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.replace('Bearer ', '');
      
      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token);
      const user = await this.usersService.findOne(payload.sub);
      
      if (!user) {
        client.disconnect();
        return;
      }

      client.user = user;
      this.connectedUsers.set(client.id, user.id);
      
      // Join user to their personal room
      client.join(`user:${user.id}`);
      
      // Join user to their team rooms
      const userTeams = await this.usersService.findAll();
      // This would need to be implemented to get user's teams
      
      console.log(`User ${user.email} connected with socket ${client.id}`);
    } catch (error) {
      console.error('WebSocket authentication failed:', error);
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    if (client.user) {
      this.connectedUsers.delete(client.id);
      console.log(`User ${client.user.email} disconnected`);
    }
  }

  @SubscribeMessage('join_team')
  async handleJoinTeam(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { teamId: string },
  ) {
    if (!client.user) return;
    
    client.join(`team:${data.teamId}`);
    console.log(`User ${client.user.email} joined team ${data.teamId}`);
  }

  @SubscribeMessage('leave_team')
  async handleLeaveTeam(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { teamId: string },
  ) {
    if (!client.user) return;
    
    client.leave(`team:${data.teamId}`);
    console.log(`User ${client.user.email} left team ${data.teamId}`);
  }

  @SubscribeMessage('todo_created')
  async handleTodoCreated(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { todo: any; teamId: string },
  ) {
    if (!client.user) return;
    
    // Broadcast to team members
    this.server.to(`team:${data.teamId}`).emit('todo_created', {
      todo: data.todo,
      createdBy: client.user,
      timestamp: new Date(),
    });
  }

  @SubscribeMessage('todo_updated')
  async handleTodoUpdated(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { todo: any; teamId: string },
  ) {
    if (!client.user) return;
    
    // Broadcast to team members
    this.server.to(`team:${data.teamId}`).emit('todo_updated', {
      todo: data.todo,
      updatedBy: client.user,
      timestamp: new Date(),
    });
  }

  @SubscribeMessage('todo_deleted')
  async handleTodoDeleted(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { todoId: string; teamId: string },
  ) {
    if (!client.user) return;
    
    // Broadcast to team members
    this.server.to(`team:${data.teamId}`).emit('todo_deleted', {
      todoId: data.todoId,
      deletedBy: client.user,
      timestamp: new Date(),
    });
  }

  @SubscribeMessage('todo_assigned')
  async handleTodoAssigned(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { todo: any; teamId: string; assigneeId: string },
  ) {
    if (!client.user) return;
    
    // Broadcast to team members
    this.server.to(`team:${data.teamId}`).emit('todo_assigned', {
      todo: data.todo,
      assignedBy: client.user,
      assigneeId: data.assigneeId,
      timestamp: new Date(),
    });
  }

  // Method to emit events from services
  emitTodoCreated(todo: any, teamId: string, createdBy: any) {
    this.server.to(`team:${teamId}`).emit('todo_created', {
      todo,
      createdBy,
      timestamp: new Date(),
    });
  }

  emitTodoUpdated(todo: any, teamId: string, updatedBy: any) {
    this.server.to(`team:${teamId}`).emit('todo_updated', {
      todo,
      updatedBy,
      timestamp: new Date(),
    });
  }

  emitTodoDeleted(todoId: string, teamId: string, deletedBy: any) {
    this.server.to(`team:${teamId}`).emit('todo_deleted', {
      todoId,
      deletedBy,
      timestamp: new Date(),
    });
  }

  emitTodoAssigned(todo: any, teamId: string, assignedBy: any, assigneeId: string) {
    this.server.to(`team:${teamId}`).emit('todo_assigned', {
      todo,
      assignedBy,
      assigneeId,
      timestamp: new Date(),
    });
  }

  emitTeamMemberAdded(teamId: string, newMember: any, addedBy: any) {
    this.server.to(`team:${teamId}`).emit('member_added', {
      member: newMember,
      addedBy,
      timestamp: new Date(),
    });
  }

  emitTeamMemberRemoved(teamId: string, removedMember: any, removedBy: any) {
    this.server.to(`team:${teamId}`).emit('member_removed', {
      member: removedMember,
      removedBy,
      timestamp: new Date(),
    });
  }
}
