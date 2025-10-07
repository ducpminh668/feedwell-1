# 🤖 AI Features Documentation

## Overview

Feedwell includes two AI-powered features that enhance team productivity and task management:

1. **Smart Task Prioritization** - AI-powered analysis of tasks to suggest optimal priority, estimated duration, and deadlines
2. **Team Workload Analysis** - AI-driven insights into team workload distribution and bottleneck identification

## Features

### 1. Smart Task Prioritization

**Endpoint:** `POST /ai/prioritize`

**Purpose:** Analyzes a task and provides intelligent recommendations for:
- Priority level (low, medium, high, urgent)
- Estimated duration (in hours)
- Suggested deadline
- Reasoning for the prioritization
- Potential dependencies
- Relevant tags for categorization

**Request:**
```json
{
  "todoId": "uuid-of-the-task"
}
```

**Response:**
```json
{
  "priority": "high",
  "estimatedDuration": 4,
  "suggestedDeadline": "2025-10-15T10:00:00.000Z",
  "reasoning": "This task is critical for the authentication flow and should be completed before other dependent features",
  "dependencies": ["Set up database schema", "Configure JWT"],
  "tags": ["authentication", "security", "backend"]
}
```

**How it works:**
- Uses OpenAI GPT-3.5-turbo to analyze task context
- Considers task title, description, current priority, due date, and assignee
- Provides structured, actionable insights
- Falls back to intelligent defaults if AI is unavailable

### 2. Team Workload Analysis

**Endpoint:** `GET /ai/workload/:teamId`

**Purpose:** Analyzes team workload to identify:
- Task distribution across team members
- Overloaded team members (bottlenecks)
- Recommendations for better task distribution

**Response:**
```json
{
  "workloadDistribution": {
    "John Doe": 5,
    "Jane Smith": 3,
    "Admin User": 2,
    "Unassigned": 1
  },
  "bottleneckAnalysis": [
    "John Doe has 5 tasks with 2 high priority items",
    "Consider redistributing urgent tasks from John Doe"
  ],
  "recommendations": [
    "Assign unassigned task to Jane Smith who has lighter workload",
    "Move one high-priority task from John Doe to Jane Smith",
    "Set clear deadlines for in-progress tasks"
  ]
}
```

**How it works:**
- Analyzes all tasks in a team
- Counts tasks per assignee and their priorities
- Identifies bottlenecks and imbalances
- Provides actionable recommendations
- Falls back to basic distribution analysis if AI is unavailable

## Implementation Details

### Backend Architecture

**Service:** `src/ai/ai.service.ts`
- Integrates with OpenAI API
- Graceful fallback to mock data when API unavailable
- Structured prompt engineering for consistent responses
- Error handling and logging

**Controller:** `src/ai/ai.controller.ts`
- REST endpoints for AI features
- JWT authentication required
- Validates user access to todos/teams

**Configuration:**
- Uses `OPENAI_API_KEY` from environment variables
- Falls back to intelligent defaults if key not configured
- Temperature set to 0.3 for consistent results

### Frontend Integration

**API Service:** `frontend/src/services/api.ts`
```typescript
export const aiApi = {
  prioritizeTask: (todoId: string) =>
    api.post('/ai/prioritize', { todoId }).then(res => res.data),
  
  analyzeWorkload: (teamId: string) =>
    api.get(`/ai/workload/${teamId}`).then(res => res.data),
};
```

## Testing the AI Features

### Method 1: Using the Test Script

```bash
# Run the automated test script
./test-ai-features.sh
```

This script will:
1. Login as admin user
2. Get a list of todos
3. Test task prioritization on the first todo
4. Test workload analysis on the team

### Method 2: Manual cURL Testing

**Get Authentication Token:**
```bash
TOKEN=$(curl -s -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@feedwell.com","password":"admin123"}' | \
  jq -r '.access_token')
```

**Test Task Prioritization:**
```bash
curl -X POST http://localhost:3001/ai/prioritize \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"todoId":"YOUR_TODO_ID"}' | jq '.'
```

**Test Workload Analysis:**
```bash
curl -X GET http://localhost:3001/ai/workload/YOUR_TEAM_ID \
  -H "Authorization: Bearer $TOKEN" | jq '.'
```

### Method 3: From the Frontend (Coming Soon)

UI integration is planned for the Todos page with:
- "🧠 AI Prioritize" button on each task
- "📊 Analyze Workload" button on the team view

## Configuration

### Setting up OpenAI API Key

1. Get an API key from [OpenAI Platform](https://platform.openai.com/api-keys)

2. Add to backend `.env` file:
```env
OPENAI_API_KEY=sk-your-api-key-here
```

3. Restart the backend:
```bash
cd backend && npm run start:dev
```

### Graceful Degradation

The AI features are designed to work even without OpenAI:

**Without OpenAI API Key:**
- Task Prioritization: Returns default priority based on current settings
- Workload Analysis: Returns basic task count distribution

**With OpenAI API Key:**
- Task Prioritization: Returns AI-powered insights and suggestions
- Workload Analysis: Returns detailed bottleneck analysis and recommendations

## Why These AI Features?

### Business Value

1. **Smart Task Prioritization**
   - Helps teams focus on the right tasks
   - Reduces decision fatigue
   - Provides consistent prioritization logic
   - Identifies task dependencies automatically

2. **Team Workload Analysis**
   - Prevents team member burnout
   - Improves task distribution
   - Identifies bottlenecks early
   - Provides actionable recommendations

### Technical Implementation

- **Prompt Engineering:** Carefully crafted prompts ensure consistent, structured responses
- **Error Handling:** Graceful fallbacks ensure the app works without AI
- **Cost Optimization:** Uses GPT-3.5-turbo for cost-effective AI integration
- **Security:** JWT authentication ensures only authorized users access AI features

## Future Enhancements

Potential improvements for the AI features:

1. **Task Clustering:** Group similar tasks automatically
2. **Deadline Prediction:** Predict realistic deadlines based on team velocity
3. **Skills Matching:** Assign tasks based on team member skills
4. **Risk Analysis:** Identify tasks at risk of missing deadlines
5. **Smart Notifications:** AI-powered notification prioritization

## Testing Results

✅ **Task Prioritization Endpoint:** Working
- Returns structured priority recommendations
- Gracefully handles missing OpenAI key
- Provides default fallback data

✅ **Workload Analysis Endpoint:** Working
- Analyzes team task distribution
- Identifies workload imbalances
- Provides actionable recommendations

📝 **Note:** Current implementation uses fallback/mock data since OpenAI API key is not configured. Add `OPENAI_API_KEY` to `.env` to enable full AI capabilities.

