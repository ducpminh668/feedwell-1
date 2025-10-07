#!/bin/bash

echo "================================================"
echo "🤖 AI Features Testing Guide for Feedwell"
echo "================================================"
echo ""

# Login and get token
echo "1️⃣  Getting authentication token..."
TOKEN=$(curl -s -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@feedwell.com","password":"admin123"}' | \
  grep -o '"access_token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "❌ Failed to get token. Is the backend running?"
  exit 1
fi

echo "✅ Token obtained: ${TOKEN:0:50}..."
echo ""

# Get todos list
echo "2️⃣  Getting todos list..."
TODOS_RESPONSE=$(curl -s -X GET http://localhost:3001/todos \
  -H "Authorization: Bearer $TOKEN")

echo "$TODOS_RESPONSE" | head -20
echo ""

# Extract first todo ID
TODO_ID=$(echo "$TODOS_RESPONSE" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
echo "📝 First todo ID: $TODO_ID"
echo ""

# Get team ID
TEAM_ID=$(echo "$TODOS_RESPONSE" | grep -o '"teamId":"[^"]*' | head -1 | cut -d'"' -f4)
echo "👥 Team ID: $TEAM_ID"
echo ""

echo "================================================"
echo "🧠 Testing AI Feature #1: Task Prioritization"
echo "================================================"
echo ""

echo "Sending request to AI prioritization endpoint..."
PRIORITIZATION=$(curl -s -X POST http://localhost:3001/ai/prioritize \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"todoId\":\"$TODO_ID\"}")

echo "$PRIORITIZATION" | jq '.' 2>/dev/null || echo "$PRIORITIZATION"
echo ""

echo "================================================"
echo "📊 Testing AI Feature #2: Workload Analysis"
echo "================================================"
echo ""

echo "Sending request to workload analysis endpoint..."
WORKLOAD=$(curl -s -X GET "http://localhost:3001/ai/workload/$TEAM_ID" \
  -H "Authorization: Bearer $TOKEN")

echo "$WORKLOAD" | jq '.' 2>/dev/null || echo "$WORKLOAD"
echo ""

echo "================================================"
echo "✅ AI Features Testing Complete!"
echo "================================================"
echo ""
echo "📝 Summary:"
echo "   - Task Prioritization: Analyzes a todo and suggests priority, duration, deadline"
echo "   - Workload Analysis: Analyzes team workload distribution and bottlenecks"
echo ""
echo "💡 Note: If you see default responses, the OpenAI API key might not be configured."
echo "   The system gracefully falls back to mock data when AI is unavailable."
echo ""

