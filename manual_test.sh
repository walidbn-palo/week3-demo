#!/bin/bash

# Manual testing script for TODO API
# Usage: ./manual_test.sh

BASE_URL="http://localhost:8000"

echo "=== TODO API Manual Test ==="
echo ""

echo "1. Health Check"
curl -s $BASE_URL/ | python3 -m json.tool
echo ""

echo "2. Create TODO"
CREATE_RESPONSE=$(curl -s -X POST $BASE_URL/api/v1/todos \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test TODO",
    "description": "Testing the API",
    "priority": "high"
  }')
echo $CREATE_RESPONSE | python3 -m json.tool
TODO_ID=$(echo $CREATE_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['id'])")
echo "Created TODO ID: $TODO_ID"
echo ""

echo "3. Get all TODOs"
curl -s $BASE_URL/api/v1/todos | python3 -m json.tool
echo ""

echo "4. Get TODO by ID"
curl -s $BASE_URL/api/v1/todos/$TODO_ID | python3 -m json.tool
echo ""

echo "5. Update TODO"
curl -s -X PUT $BASE_URL/api/v1/todos/$TODO_ID \
  -H "Content-Type: application/json" \
  -d '{
    "status": "completed",
    "title": "Updated TODO"
  }' | python3 -m json.tool
echo ""

echo "6. Delete TODO"
curl -s -X DELETE $BASE_URL/api/v1/todos/$TODO_ID -w "Status: %{http_code}\n"
echo ""

echo "7. Verify deletion (should return 404)"
curl -s $BASE_URL/api/v1/todos/$TODO_ID -w "\nStatus: %{http_code}\n"
echo ""

echo "=== Test Complete ==="
