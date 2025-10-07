import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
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
export class AiGeminiService {
  private readonly logger = new Logger(AiGeminiService.name);
  private genAI: GoogleGenerativeAI | null = null;
  private model: any;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
      this.logger.log('Google Gemini AI initialized');
    } else {
      this.logger.warn('GEMINI_API_KEY not found, using fallback responses');
    }
  }

  async prioritizeTask(todo: Todo): Promise<TaskPrioritization> {
    try {
      if (!this.model) {
        return this.getDefaultPrioritization(todo);
      }

      const prompt = this.buildPrioritizationPrompt(todo);
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return this.parsePrioritizationResponse(text, todo);
    } catch (error) {
      this.logger.error('Gemini AI prioritization failed:', error);
      return this.getDefaultPrioritization(todo);
    }
  }

  async analyzeTeamWorkload(teamTodos: Todo[]): Promise<{
    workloadDistribution: Record<string, number>;
    bottleneckAnalysis: string[];
    recommendations: string[];
  }> {
    try {
      if (!this.model) {
        return this.getDefaultWorkloadAnalysis(teamTodos);
      }

      const prompt = this.buildWorkloadAnalysisPrompt(teamTodos);
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return this.parseWorkloadAnalysisResponse(text, teamTodos);
    } catch (error) {
      this.logger.error('Gemini AI workload analysis failed:', error);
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

Please provide your analysis in JSON format with these exact keys:
{
  "priority": "low|medium|high|urgent",
  "estimatedDuration": <number in hours>,
  "suggestedDeadline": "<ISO date string>",
  "reasoning": "<your explanation>",
  "dependencies": ["<task1>", "<task2>"],
  "tags": ["<tag1>", "<tag2>"]
}

Respond ONLY with valid JSON, no additional text.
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

Please provide your analysis in JSON format with these exact keys:
{
  "workloadDistribution": {"Member Name": <task count>},
  "bottleneckAnalysis": ["<analysis1>", "<analysis2>"],
  "recommendations": ["<recommendation1>", "<recommendation2>"]
}

Respond ONLY with valid JSON, no additional text.
    `.trim();
  }

  private parsePrioritizationResponse(response: string, todo: Todo): TaskPrioritization {
    try {
      // Extract JSON from response (Gemini sometimes adds extra text)
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }
      
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        priority: parsed.priority || 'medium',
        estimatedDuration: parsed.estimatedDuration || 2,
        suggestedDeadline: parsed.suggestedDeadline ? new Date(parsed.suggestedDeadline) : this.calculateDefaultDeadline(todo),
        reasoning: parsed.reasoning || 'AI analysis completed',
        dependencies: parsed.dependencies || [],
        tags: parsed.tags || [],
      };
    } catch (error) {
      this.logger.warn('Failed to parse Gemini response, using defaults');
      return this.getDefaultPrioritization(todo);
    }
  }

  private parseWorkloadAnalysisResponse(response: string, todos: Todo[]): any {
    try {
      // Extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }
      
      const parsed = JSON.parse(jsonMatch[0]);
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
      reasoning: 'Default prioritization applied (AI unavailable)',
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
      bottleneckAnalysis: ['Analysis unavailable - AI not configured'],
      recommendations: ['Consider redistributing tasks for better balance'],
    };
  }

  private calculateDefaultDeadline(todo: Todo): Date {
    const now = new Date();
    const daysToAdd = todo.priority === 'urgent' ? 1 : todo.priority === 'high' ? 3 : todo.priority === 'medium' ? 7 : 14;
    return new Date(now.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
  }
}

