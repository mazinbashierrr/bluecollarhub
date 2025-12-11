#!/bin/bash

API_URL="http://localhost:3001/api"

echo "🧪 Testing BlueCollarHub API"
echo "=============================="
echo ""

# Test 1: Register a customer
echo "📝 Test 1: Register Customer"
CUSTOMER_RESPONSE=$(curl -s -X POST $API_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"testcustomer@example.com","password":"password123","role":"CUSTOMER"}')

CUSTOMER_TOKEN=$(echo $CUSTOMER_RESPONSE | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

if [ -n "$CUSTOMER_TOKEN" ]; then
    echo "✅ Customer registered successfully"
    echo "Token: ${CUSTOMER_TOKEN:0:20}..."
else
    echo "❌ Failed to register customer"
    echo "Response: $CUSTOMER_RESPONSE"
fi
echo ""

# Test 2: Register a worker
echo "📝 Test 2: Register Worker"
WORKER_RESPONSE=$(curl -s -X POST $API_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"testworker@example.com","password":"password123","role":"WORKER"}')

WORKER_TOKEN=$(echo $WORKER_RESPONSE | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

if [ -n "$WORKER_TOKEN" ]; then
    echo "✅ Worker registered successfully"
    echo "Token: ${WORKER_TOKEN:0:20}..."
else
    echo "❌ Failed to register worker"
    echo "Response: $WORKER_RESPONSE"
fi
echo ""

# Test 3: Get current user
echo "📝 Test 3: Get Current User (Customer)"
USER_RESPONSE=$(curl -s -X GET $API_URL/users/me \
  -H "Authorization: Bearer $CUSTOMER_TOKEN")

if echo "$USER_RESPONSE" | grep -q "customerProfile"; then
    echo "✅ Successfully retrieved user profile"
else
    echo "❌ Failed to get user profile"
    echo "Response: $USER_RESPONSE"
fi
echo ""

# Test 4: List workers
echo "📝 Test 4: List All Workers"
WORKERS_RESPONSE=$(curl -s -X GET $API_URL/workers)

if echo "$WORKERS_RESPONSE" | grep -q "\["; then
    echo "✅ Successfully retrieved workers list"
else
    echo "❌ Failed to get workers"
    echo "Response: $WORKERS_RESPONSE"
fi
echo ""

# Test 5: List job requests
echo "📝 Test 5: List Job Requests"
JOBS_RESPONSE=$(curl -s -X GET $API_URL/job-requests)

if echo "$JOBS_RESPONSE" | grep -q "\["; then
    echo "✅ Successfully retrieved job requests list"
else
    echo "❌ Failed to get job requests"
    echo "Response: $JOBS_RESPONSE"
fi
echo ""

echo "=============================="
echo "🎉 Testing complete!"
echo ""
echo "💡 Tips:"
echo "  - Save these tokens for further testing"
echo "  - Customer Token: $CUSTOMER_TOKEN"
echo "  - Worker Token: $WORKER_TOKEN"
