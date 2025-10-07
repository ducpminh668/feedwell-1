// User types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Team types
export interface TeamMember {
  id: string;
  teamId: string;
  userId: string;
  role: 'admin' | 'member';
  isActive: boolean;
  joinedAt: string;
  user?: User;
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
  createdBy?: User;
}

// Todo types
export type TodoStatus = 'todo' | 'in_progress' | 'done' | 'cancelled';
export type TodoPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Todo {
  id: string;
  title: string;
  description?: string;
  status: TodoStatus;
  priority: TodoPriority;
  dueDate?: string;
  assigneeId?: string;
  createdById: string;
  teamId: string;
  createdAt: string;
  updatedAt: string;
  assignee?: User;
  createdBy?: User;
  team?: Team;
}

// Form types
export interface CreateTodoDto {
  title: string;
  description?: string;
  priority?: TodoPriority;
  dueDate?: string;
  assigneeId?: string;
  teamId: string;
}

export interface UpdateTodoDto {
  title?: string;
  description?: string;
  status?: TodoStatus;
  priority?: TodoPriority;
  dueDate?: string;
  assigneeId?: string;
}

// WebSocket event types
export interface TodoCreatedEvent {
  todo: Todo;
}

export interface TodoUpdatedEvent {
  todo: Todo;
}

export interface TodoDeletedEvent {
  todoId: string;
}

export interface TodoAssignedEvent {
  todo: Todo;
  assigneeId: string;
}

export interface MemberAddedEvent {
  member: TeamMember;
  teamId: string;
}

export interface MemberRemovedEvent {
  memberId: string;
  teamId: string;
}

// Error types
export interface ApiError {
  message: string;
  statusCode?: number;
  error?: string;
}

