#!/bin/bash
# deploy.sh — Run this once from your machine to publish to GitHub + Vercel

set -e

echo "🎯 Market Gap Finder — Deploy Script"
echo "======================================"

# 1. Check dependencies
command -v git >/dev/null 2>&1 || { echo "❌ git not found. Install git first."; exit 1; }
command -v node >/dev/null 2>&1 || { echo "❌ node not found. Install Node.js 18+ first."; exit 1; }

# 2. Install Vercel CLI if not present
if ! command -v vercel >/dev/null 2>&1; then
  echo "📦 Installing Vercel CLI..."
  npm install -g vercel
fi

# 3. GitHub
echo ""
echo "📁 Setting up GitHub..."
echo "  → Go to https://github.com/new"
echo "  → Create a PUBLIC repo named: market-gap-finder"
echo ""
read -p "  Paste your GitHub repo URL: " GITHUB_URL

git init
git add .
git commit -m "initial commit — Market Gap Finder"
git branch -M main
git remote add origin "$GITHUB_URL"
git push -u origin main
echo "✅ Code pushed to GitHub!"

# 4. Vercel deploy
echo ""
echo "🚀 Deploying to Vercel..."
vercel --prod

echo ""
echo "======================================"
echo "✅ DEPLOYED!"
echo ""
echo "⚠️  Add your API key in Vercel Dashboard:"
echo "  Settings → Environment Variables"
echo "  ANTHROPIC_API_KEY = sk-ant-..."
echo "  Then: vercel --prod"
echo "======================================"
