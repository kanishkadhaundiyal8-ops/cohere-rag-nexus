# Push to GitHub - Complete Guide

## Step 1: Create a New GitHub Repository

1. Go to https://github.com/new
2. Enter **Repository name**: `cohere-rag-nexus` (or your preferred name)
3. Set **Visibility**: Public or Private
4. **DO NOT** initialize with README, .gitignore, or License (we already have these)
5. Click **Create repository**

## Step 2: Run These Commands

Open your terminal in the project folder and run these commands one by one:

```bash
# 1. Navigate to your project (if not already there)
cd cohere-rag-nexus

# 2. Set your git identity (only needed once per machine)
git config user.name "Your Name"
git config user.email "your.email@example.com"

# 3. Add the GitHub remote (replace with YOUR repo URL)
git remote add origin https://github.com/YOUR_USERNAME/cohere-rag-nexus.git

# 4. Verify the remote was added
git remote -v

# 5. Stage all project files
git add -A

# 6. Commit everything
git commit -m "feat: initial commit - Cohere RAG Nexus platform

- Fullstack RAG platform with React + tRPC + Cohere AI
- Document ingestion, chunking, embedding pipeline
- Semantic and hybrid search with vector similarity
- RAG chat interface with context retrieval
- Real-time analytics dashboard
- Docker + CI/CD configuration"

# 7. Push to GitHub
git push -u origin main
```

## Alternative: Using SSH (Recommended)

If you have SSH keys set up with GitHub, use this remote URL instead:

```bash
git remote add origin git@github.com:YOUR_USERNAME/cohere-rag-nexus.git
```

## After First Push

For all future updates, you only need these 3 commands:

```bash
git add -A
git commit -m "your update message"
git push
```

## Troubleshooting

### If "main" branch doesn't exist
```bash
git branch -m main        # rename current branch to main
git push -u origin main   # push to GitHub
```

### If you get "remote already exists"
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/cohere-rag-nexus.git
```

### If you get authentication errors
- Use a **Personal Access Token** instead of your password
- Go to https://github.com/settings/tokens
- Generate a new token with "repo" scope
- Use the token as your password when prompted
