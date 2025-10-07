import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Todo } from './entities/todo.entity';
import { TeamMember } from '../teams/entities/team-member.entity';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { AssignTodoDto } from './dto/assign-todo.dto';

@Injectable()
export class TodosService {
  constructor(
    @InjectRepository(Todo)
    private todosRepository: Repository<Todo>,
    @InjectRepository(TeamMember)
    private teamMembersRepository: Repository<TeamMember>,
  ) {}

  async create(createTodoDto: CreateTodoDto, userId: string): Promise<Todo> {
    // Check if user is a member of the team
    const membership = await this.teamMembersRepository.findOne({
      where: { teamId: createTodoDto.teamId, userId, isActive: true },
    });

    if (!membership) {
      throw new ForbiddenException('You are not a member of this team');
    }

    const todo = this.todosRepository.create({
      ...createTodoDto,
      createdById: userId,
      dueDate: createTodoDto.dueDate ? new Date(createTodoDto.dueDate) : null,
    });

    return this.todosRepository.save(todo);
  }

  async findAll(userId: string, teamId?: string): Promise<Todo[]> {
    const query = this.todosRepository
      .createQueryBuilder('todo')
      .leftJoinAndSelect('todo.assignee', 'assignee')
      .leftJoinAndSelect('todo.createdBy', 'createdBy')
      .leftJoinAndSelect('todo.team', 'team')
      .leftJoin('team.members', 'member')
      .where('member.userId = :userId', { userId })
      .andWhere('member.isActive = :isActive', { isActive: true });

    if (teamId) {
      query.andWhere('todo.teamId = :teamId', { teamId });
    }

    return query.getMany();
  }

  async findOne(id: string, userId: string): Promise<Todo> {
    const todo = await this.todosRepository
      .createQueryBuilder('todo')
      .leftJoinAndSelect('todo.assignee', 'assignee')
      .leftJoinAndSelect('todo.createdBy', 'createdBy')
      .leftJoinAndSelect('todo.team', 'team')
      .leftJoin('team.members', 'member')
      .where('todo.id = :id', { id })
      .andWhere('member.userId = :userId', { userId })
      .andWhere('member.isActive = :isActive', { isActive: true })
      .getOne();

    if (!todo) {
      throw new NotFoundException('Todo not found or you do not have access');
    }

    return todo;
  }

  async update(id: string, updateTodoDto: UpdateTodoDto, userId: string): Promise<Todo> {
    const todo = await this.findOne(id, userId);

    // Check if user is the creator or assignee
    if (todo.createdById !== userId && todo.assigneeId !== userId) {
      throw new ForbiddenException('You can only update todos you created or are assigned to');
    }

    Object.assign(todo, {
      ...updateTodoDto,
      dueDate: updateTodoDto.dueDate ? new Date(updateTodoDto.dueDate) : todo.dueDate,
    });

    return this.todosRepository.save(todo);
  }

  async remove(id: string, userId: string): Promise<void> {
    const todo = await this.findOne(id, userId);

    // Only creator can delete
    if (todo.createdById !== userId) {
      throw new ForbiddenException('You can only delete todos you created');
    }

    await this.todosRepository.remove(todo);
  }

  async assign(id: string, assignTodoDto: AssignTodoDto, userId: string): Promise<Todo> {
    const todo = await this.findOne(id, userId);

    // Check if user is a member of the team
    const membership = await this.teamMembersRepository.findOne({
      where: { teamId: todo.teamId, userId, isActive: true },
    });

    if (!membership) {
      throw new ForbiddenException('You are not a member of this team');
    }

    todo.assigneeId = assignTodoDto.assigneeId || null;
    return this.todosRepository.save(todo);
  }

  async getTeamTodos(teamId: string, userId: string): Promise<Todo[]> {
    // Check if user is a member of the team
    const membership = await this.teamMembersRepository.findOne({
      where: { teamId, userId, isActive: true },
    });

    if (!membership) {
      throw new ForbiddenException('You are not a member of this team');
    }

    return this.todosRepository
      .createQueryBuilder('todo')
      .leftJoinAndSelect('todo.assignee', 'assignee')
      .leftJoinAndSelect('todo.createdBy', 'createdBy')
      .where('todo.teamId = :teamId', { teamId })
      .orderBy('todo.createdAt', 'DESC')
      .getMany();
  }
}
