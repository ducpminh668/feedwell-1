# 🆓 Free AI Integration Guide

This guide shows you how to integrate **completely free AI** into Feedwell without requiring a credit card.

## 📋 Free AI Options Comparison

| Service | Free Tier | Credit Card? | Ease of Setup | Best For |
|---------|-----------|--------------|---------------|----------|
| **Google Gemini** | 60 req/min | ❌ No | ⭐⭐⭐⭐⭐ Easy | **Recommended** |
| Hugging Face | Unlimited* | ❌ No | ⭐⭐⭐ Medium | Custom models |
| Groq | 30 req/min | ❌ No | ⭐⭐⭐⭐ Easy | Fast inference |
| Local LLM (Ollama) | Unlimited | ❌ No | ⭐⭐ Advanced | Privacy-focused |

*May have rate limits

---

## 🥇 Option 1: Google Gemini (Recommended)

### Why Gemini?
- ✅ **Completely FREE** - No credit card required
- ✅ **60 requests per minute** - More than enough for development
- ✅ **Easy setup** - 5 minutes
- ✅ **Production ready** - Google's powerful AI

### Step 1: Get Gemini API Key

1. Go to [https://makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)
2. Click **"Get API Key"** or **"Create API Key"**
3. Select **"Create API key in new project"** or choose existing project
4. Copy your API key (starts with `AIza...`)

### Step 2: Install Gemini SDK

```bash
cd backend
npm install @google/generative-ai
```

### Step 3: Configure Environment

Add to `backend/.env`:
```env
# Use Gemini instead of OpenAI (FREE!)
GEMINI_API_KEY=AIzaSy...your-key-here
AI_PROVIDER=gemini
```

### Step 4: Update AI Module

Update `backend/src/ai/ai.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { AiGeminiService } from './ai-gemini.service';
import { Todo } from '../todos/entities/todo.entity';
import { TodosModule } from '../todos/todos.module';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([Todo]),
    TodosModule,
  ],
  controllers: [AiController],
  providers: [
    AiService,
    AiGeminiService,
    {
      provide: 'AI_SERVICE',
      useFactory: (config, aiService, geminiService) => {
        const provider = config.get('AI_PROVIDER') || 'openai';
        return provider === 'gemini' ? geminiService : aiService;
      },
      inject: [ConfigModule, AiService, AiGeminiService],
    },
  ],
  exports: ['AI_SERVICE'],
})
export class AiModule {}
```

### Step 5: Update Controller

Update `backend/src/ai/ai.controller.ts`:

```typescript
import { Controller, Post, Body, Get, Param, UseGuards, Request, Inject } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TodosService } from '../todos/todos.service';
import { PrioritizeTodoDto } from './dto/prioritize-todo.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(
    @Inject('AI_SERVICE') private readonly aiService: any,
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
```

### Step 6: Test It!

```bash
# Restart backend
cd backend && npm run start:dev

# Run test script
./test-ai-features.sh
```

You should see **real AI-powered responses** now! 🎉

---

## 🚀 Option 2: Groq (Super Fast & Free)

Groq offers **blazing fast** inference with a free tier.

### Setup Groq:

1. **Get API Key:**
   - Go to [https://console.groq.com](https://console.groq.com)
   - Sign up (no credit card)
   - Get API key from dashboard

2. **Install SDK:**
   ```bash
   cd backend
   npm install groq-sdk
   ```

3. **Add to .env:**
   ```env
   GROQ_API_KEY=gsk_...your-key-here
   AI_PROVIDER=groq
   ```

4. **Create service:** (Similar to Gemini implementation)

---

## 🤗 Option 3: Hugging Face (Open Source Models)

Use free open-source models from Hugging Face.

### Setup Hugging Face:

1. **Get API Token:**
   - Go to [https://huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)
   - Create new token (no credit card)

2. **Install SDK:**
   ```bash
   cd backend
   npm install @huggingface/inference
   ```

3. **Add to .env:**
   ```env
   HUGGINGFACE_TOKEN=hf_...your-token-here
   AI_PROVIDER=huggingface
   ```

---

## 💻 Option 4: Local LLM with Ollama (100% Free & Private)

Run AI **completely offline** on your machine!

### Setup Ollama:

1. **Install Ollama:**
   ```bash
   # macOS
   brew install ollama
   
   # Or download from: https://ollama.ai
   ```

2. **Start Ollama:**
   ```bash
   ollama serve
   ```

3. **Pull a model:**
   ```bash
   # Lightweight model (~4GB)
   ollama pull llama2
   
   # Or smaller model (~2GB)
   ollama pull phi
   ```

4. **Install SDK:**
   ```bash
   cd backend
   npm install ollama
   ```

5. **Add to .env:**
   ```env
   AI_PROVIDER=ollama
   OLLAMA_MODEL=llama2
   OLLAMA_BASE_URL=http://localhost:11434
   ```

---

## 📊 Comparison for Feedwell

### For Production (Recommended):
**Google Gemini** ✅
- Free tier is generous
- Fast and reliable
- No credit card needed
- Production-ready

### For Privacy:
**Ollama (Local)** 🔒
- 100% private
- No API calls
- Runs offline
- Requires good hardware

### For Speed:
**Groq** ⚡
- Fastest inference
- Free tier available
- Great for real-time

---

## 🔧 Quick Setup (Gemini - Easiest)

1. **Get API Key:** [https://makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)

2. **Install package:**
   ```bash
   cd backend
   npm install @google/generative-ai
   ```

3. **Add to .env:**
   ```env
   GEMINI_API_KEY=AIzaSy...
   AI_PROVIDER=gemini
   ```

4. **Restart backend:**
   ```bash
   npm run start:dev
   ```

5. **Test:**
   ```bash
   ./test-ai-features.sh
   ```

---

## 🎯 Current Implementation

The Gemini service is already created at:
- `backend/src/ai/ai-gemini.service.ts`

Just follow Steps 1-3 above to activate it!

---

## 💡 Tips

1. **Start with Gemini** - Easiest and most reliable
2. **Free tier limits:**
   - Gemini: 60 requests/minute (plenty for dev)
   - Groq: 30 requests/minute
   - Hugging Face: Rate limited per model
3. **For production:** Consider keeping fallback logic (already implemented)
4. **For privacy:** Use Ollama (local, offline)

---

## 📝 Summary

**Best Options:**
1. 🥇 **Gemini** - Free, easy, reliable (Recommended)
2. 🥈 **Groq** - Free, very fast
3. 🥉 **Ollama** - Free, private, offline

**All are completely FREE and don't require a credit card!** 🎉

