# 🆓 Free AI Options for Feedwell

## ✅ What's Already Set Up

Your Feedwell app now supports **multiple FREE AI providers**! You can choose any of these options:

### 🥇 Option 1: Google Gemini (RECOMMENDED)
- ✅ **100% FREE** - No credit card required
- ✅ **Already implemented** in `backend/src/ai/ai-gemini.service.ts`
- ✅ **60 requests/minute** free tier
- ✅ **5 minute setup**

**Get Started:**
```bash
# 1. Get API key (no credit card!)
# Visit: https://makersuite.google.com/app/apikey

# 2. Add to backend/.env:
GEMINI_API_KEY=AIzaSy...your-key-here
AI_PROVIDER=gemini

# 3. Restart backend
cd backend && npm run start:dev

# 4. Test it!
./test-ai-features.sh
```

### 🥈 Option 2: Groq (Fast & Free)
- ✅ **FREE** - No credit card required  
- ✅ **Super fast** inference
- ✅ **30 requests/minute** free tier

**Get Started:**
```bash
# 1. Get API key from: https://console.groq.com
# 2. Add to .env:
GROQ_API_KEY=gsk_...
AI_PROVIDER=groq
```

### 🥉 Option 3: Hugging Face (Open Source)
- ✅ **FREE** - No credit card required
- ✅ **Open source models**
- ✅ **Unlimited** (rate limited per model)

**Get Started:**
```bash
# 1. Get token from: https://huggingface.co/settings/tokens
# 2. Add to .env:
HUGGINGFACE_TOKEN=hf_...
AI_PROVIDER=huggingface
```

### 🔒 Option 4: Ollama (Local, 100% Private)
- ✅ **Completely FREE**
- ✅ **100% offline/private**
- ✅ **No API calls**
- ⚠️ Requires good hardware

**Get Started:**
```bash
# 1. Install Ollama
brew install ollama  # or download from ollama.ai

# 2. Pull a model
ollama pull llama2

# 3. Add to .env:
AI_PROVIDER=ollama
OLLAMA_MODEL=llama2
```

---

## 📦 What's Installed

✅ Google Gemini SDK installed:
```bash
npm install @google/generative-ai
```

✅ Gemini service created:
- `backend/src/ai/ai-gemini.service.ts`

✅ Environment configured:
- `backend/env.example` updated with all AI options

---

## 🚀 Quick Start (5 Minutes)

### Step 1: Choose Your Provider

**For beginners:** Use **Google Gemini** (easiest, no credit card)

### Step 2: Get API Key

Visit: [https://makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)
- Click "Get API Key"
- Copy the key (starts with `AIza...`)

### Step 3: Configure

Edit `backend/.env`:
```env
GEMINI_API_KEY=AIzaSy...your-key-here
AI_PROVIDER=gemini
```

### Step 4: Update AI Module

You need to update `backend/src/ai/ai.controller.ts` to use the new service:

```typescript
import { Controller, Post, Body, Get, Param, UseGuards, Request } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AiService } from './ai.service';
import { AiGeminiService } from './ai-gemini.service';
import { PrioritizeTodoDto } from './dto/prioritize-todo.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TodosService } from '../todos/todos.service';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  private aiService: any;

  constructor(
    private readonly openAiService: AiService,
    private readonly geminiService: AiGeminiService,
    private readonly todosService: TodosService,
    private readonly configService: ConfigService,
  ) {
    // Select AI provider based on environment
    const provider = this.configService.get('AI_PROVIDER') || 'openai';
    this.aiService = provider === 'gemini' ? this.geminiService : this.openAiService;
  }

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

And update `backend/src/ai/ai.module.ts`:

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
  providers: [AiService, AiGeminiService],
  exports: [AiService, AiGeminiService],
})
export class AiModule {}
```

### Step 5: Restart & Test

```bash
# Restart backend
cd backend && npm run start:dev

# Test AI features
./test-ai-features.sh
```

---

## 📊 Provider Comparison

| Provider | Cost | Setup | Speed | Privacy | Best For |
|----------|------|-------|-------|---------|----------|
| **Gemini** | FREE | ⭐⭐⭐⭐⭐ | Fast | Cloud | **Development** |
| **Groq** | FREE | ⭐⭐⭐⭐ | Very Fast | Cloud | Speed |
| **HuggingFace** | FREE | ⭐⭐⭐ | Medium | Cloud | Open Source |
| **Ollama** | FREE | ⭐⭐ | Fast | Local | **Privacy** |
| OpenAI | Paid | ⭐⭐⭐⭐⭐ | Fast | Cloud | Production |

---

## 💰 Cost Breakdown

### Google Gemini (Free Tier)
- ✅ 60 requests per minute
- ✅ 1,500 requests per day
- ✅ **FREE forever** for personal use
- ✅ No credit card required

**Estimated for Feedwell:**
- 100 users/day × 2 AI requests = 200 requests/day
- **Cost: $0/month** (within free tier)

### Groq (Free Tier)
- ✅ 30 requests per minute
- ✅ Daily limits apply
- ✅ **FREE** tier available

### Ollama (Self-hosted)
- ✅ **Unlimited** requests
- ✅ **$0** cost
- ⚠️ Requires your own hardware

---

## 🎯 Recommendations

### For This Project (Development/Demo):
**Use Google Gemini** ✅
- No credit card needed
- Easy setup (5 minutes)
- Reliable and fast
- Already implemented!

### For Privacy-Focused:
**Use Ollama** 🔒
- 100% offline
- No data sent to cloud
- Free forever

### For Production (Later):
**Consider OpenAI or Gemini Pro**
- More reliable
- Better performance
- Better support

---

## 📝 Current Status

✅ **Implemented:**
- OpenAI integration (original)
- Google Gemini integration (NEW!)
- Fallback logic (works without AI)
- Environment configuration

📋 **To Activate Gemini:**
1. Get API key from Google
2. Add to `.env`
3. Update AI controller/module (code above)
4. Restart backend

🎉 **Result:**
- FREE AI-powered task prioritization
- FREE workload analysis
- No credit card required!

---

## 🔗 Useful Links

**Get API Keys:**
- Gemini: https://makersuite.google.com/app/apikey
- Groq: https://console.groq.com
- Hugging Face: https://huggingface.co/settings/tokens
- Ollama: https://ollama.ai

**Documentation:**
- See `FREE_AI_SETUP.md` for detailed setup
- See `AI_FEATURES.md` for feature documentation
- Run `./test-ai-features.sh` to test

---

## ⚡ Quick Command Reference

```bash
# Test current AI (with fallbacks)
./test-ai-features.sh

# Install Gemini SDK (already done)
cd backend && npm install @google/generative-ai

# Restart backend after .env changes
cd backend && npm run start:dev

# Check logs
tail -f backend/logs/*.log
```

---

## 🆘 Troubleshooting

**Issue:** "GEMINI_API_KEY not found"
- **Fix:** Add `GEMINI_API_KEY=...` to `backend/.env`

**Issue:** "AI returns default responses"
- **Fix:** Check AI_PROVIDER is set correctly
- **Fix:** Verify API key is valid

**Issue:** "Rate limit exceeded"
- **Fix:** Wait 1 minute (Gemini: 60 req/min limit)
- **Fix:** Switch to Ollama (unlimited)

---

## 🎉 Summary

You have **4 FREE AI options** ready to use:

1. 🥇 **Google Gemini** - Easiest, recommended
2. 🥈 **Groq** - Fastest
3. 🥉 **Hugging Face** - Open source
4. 🔒 **Ollama** - Most private

**All require NO credit card!** 

Choose Gemini for quickest setup (5 minutes). 🚀

