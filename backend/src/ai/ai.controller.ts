import { Controller, Post, Body, Get, Param, UseGuards, Request } from '@nestjs/common';
import { AiService } from './ai.service';
import { PrioritizeTodoDto } from './dto/prioritize-todo.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TodosService } from '../todos/todos.service';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(
    private readonly aiService: AiService,
    private readonly todosService: TodosService,
  ) {}

  @Post('prioritize')
  async prioritizeTask(@Body() prioritizeTodoDto: PrioritizeTodoDto, @Request() req) {
    const todo = await this.todosService.findOne(prioritizeTodoDto.todoId, req.user.id);
    return this.aiService.prioritizeTask(todo);
  }

  @Get('workload/:teamId')
  async analyzeTeamWorkload(@Param('teamId') teamId: string, @Request() req) {
    const todos = await this.todosService.getTeamTodos(teamId, req.user.id);
    return this.aiService.analyzeTeamWorkload(todos);
  }
}
