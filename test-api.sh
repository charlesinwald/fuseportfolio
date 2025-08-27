#!/bin/bash

API_BASE="http://localhost:8001/api/v1"

echo "🧪 Testing Portfolio Manager API..."
echo ""

echo "1. Health Check:"
curl -s "${API_BASE}/health" | jq '.' || echo "Failed to connect"
echo ""

echo "2. Dashboard Data:"
curl -s "${API_BASE}/dashboard" | jq '.total_funds, .total_aum, .best_performer' || echo "Failed to get dashboard"
echo ""

echo "3. Funds List:"
curl -s "${API_BASE}/funds" | jq '.[0] | .fund_id, .name, .fund_type' || echo "Failed to get funds"
echo ""

echo "4. Fund Details:"
curl -s "${API_BASE}/funds/fund_1" | jq '.name, .total_assets, .holdings | length' || echo "Failed to get fund details"
echo ""

echo "✅ API test completed!"