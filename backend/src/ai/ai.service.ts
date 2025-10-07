import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { Todo } from '../todos/entities/todo.entity';

export interface TaskPrioritization {
  priority: 'low' | 'medium' | 'high' | 'urgent';
  estimatedDuration: number; // in hours
  suggestedDeadline: Date;
  reasoning: string;
  dependencies: string[];
  tags: string[];
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private openai: OpenAI;

  constructor(private configService: ConfigService) {
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>('OPENAI_API_KEY'),
    });
  }

  async prioritizeTask(todo: Todo): Promise<TaskPrioritization> {
    try {
      const prompt = this.buildPrioritizationPrompt(todo);
      
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an AI assistant that helps prioritize and analyze tasks for team productivity. Provide structured, actionable insights.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 500,
      });

      const response = completion.choices[0]?.message?.content;
      return this.parsePrioritizationResponse(response, todo);
    } catch (error) {
      this.logger.error('AI prioritization failed:', error);
      return this.getDefaultPrioritization(todo);
    }
  }

  async analyzeTeamWorkload(teamTodos: Todo[]): Promise<{
    workloadDistribution: Record<string, number>;
    bottleneckAnalysis: string[];
    recommendations: string[];
  }> {
    try {
      const prompt = this.buildWorkloadAnalysisPrompt(teamTodos);
      
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an AI assistant that analyzes team workload and provides productivity insights.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 600,
      });

      const response = completion.choices[0]?.message?.content;
      return this.parseWorkloadAnalysisResponse(response, teamTodos);
    } catch (error) {
      this.logger.error('AI workload analysis failed:', error);
      return this.getDefaultWorkloadAnalysis(teamTodos);
    }
  }

  private buildPrioritizationPrompt(todo: Todo): string {
    return `
Analyze this task and provide prioritization insights:

Task: ${todo.title}
Description: ${todo.description || 'No description provided'}
Current Priority: ${todo.priority}
Due Date: ${todo.dueDate ? todo.dueDate.toISOString() : 'Not set'}
Assignee: ${todo.assignee ? `${todo.assignee.firstName} ${todo.assignee.lastName}` : 'Unassigned'}

Please provide:
1. Priority level (low, medium, high, urgent)
2. Estimated duration in hours
3. Suggested deadline (if not set)
4. Reasoning for the prioritization
5. Potential dependencies (other tasks this might depend on)
6. Relevant tags for categorization

Format your response as JSON with these exact keys: priority, estimatedDuration, suggestedDeadline, reasoning, dependencies, tags.
    `.trim();
  }

  private buildWorkloadAnalysisPrompt(todos: Todo[]): string {
    const todoSummary = todos.map(todo => ({
      title: todo.title,
      priority: todo.priority,
      status: todo.status,
      assignee: todo.assignee ? `${todo.assignee.firstName} ${todo.assignee.lastName}` : 'Unassigned',
      dueDate: todo.dueDate?.toISOString(),
    }));

    return `
Analyze this team's workload and provide insights:

Team Tasks: ${JSON.stringify(todoSummary, null, 2)}

Please provide:
1. Workload distribution by assignee
2. Bottleneck analysis (overloaded team members)
3. Recommendations for better task distribution

Format your response as JSON with these exact keys: workloadDistribution, bottleneckAnalysis, recommendations.
    `.trim();
  }

  private parsePrioritizationResponse(response: string, todo: Todo): TaskPrioritization {
    try {
      const parsed = JSON.parse(response);
      return {
        priority: parsed.priority || 'medium',
        estimatedDuration: parsed.estimatedDuration || 2,
        suggestedDeadline: parsed.suggestedDeadline ? new Date(parsed.suggestedDeadline) : this.calculateDefaultDeadline(todo),
        reasoning: parsed.reasoning || 'AI analysis unavailable',
        dependencies: parsed.dependencies || [],
        tags: parsed.tags || [],
      };
    } catch (error) {
      this.logger.warn('Failed to parse AI response, using defaults');
      return this.getDefaultPrioritization(todo);
    }
  }

  private parseWorkloadAnalysisResponse(response: string, todos: Todo[]): any {
    try {
      const parsed = JSON.parse(response);
      return {
        workloadDistribution: parsed.workloadDistribution || {},
        bottleneckAnalysis: parsed.bottleneckAnalysis || [],
        recommendations: parsed.recommendations || [],
      };
    } catch (error) {
      this.logger.warn('Failed to parse workload analysis response, using defaults');
      return this.getDefaultWorkloadAnalysis(todos);
    }
  }

  private getDefaultPrioritization(todo: Todo): TaskPrioritization {
    return {
      priority: todo.priority as any,
      estimatedDuration: 2,
      suggestedDeadline: todo.dueDate || this.calculateDefaultDeadline(todo),
      reasoning: 'Default prioritization applied',
      dependencies: [],
      tags: [],
    };
  }

  private getDefaultWorkloadAnalysis(todos: Todo[]): any {
    const assigneeCounts = todos.reduce((acc, todo) => {
      const assignee = todo.assignee ? `${todo.assignee.firstName} ${todo.assignee.lastName}` : 'Unassigned';
      acc[assignee] = (acc[assignee] || 0) + 1;
      return acc;
    }, {});

    return {
      workloadDistribution: assigneeCounts,
      bottleneckAnalysis: ['Analysis unavailable'],
      recommendations: ['Consider redistributing tasks for better balance'],
    };
  }

  private calculateDefaultDeadline(todo: Todo): Date {
    const now = new Date();
    const daysToAdd = todo.priority === 'urgent' ? 1 : todo.priority === 'high' ? 3 : todo.priority === 'medium' ? 7 : 14;
    return new Date(now.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
  }
}
