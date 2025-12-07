# Deploying Good News Bible Study Club to Netlify

This guide explains how to deploy the app to Netlify through GitHub.

## Prerequisites

1. A GitHub account
2. A Netlify account (free tier works)
3. A PostgreSQL database (recommended: [Neon](https://neon.tech) - free tier available)

## Step 1: Set Up Your Database

1. Create a free PostgreSQL database at [Neon](https://neon.tech)
2. Copy the connection string (it looks like: `postgres://user:password@host/database`)
3. Save this for later - you'll need it as `DATABASE_URL`

## Step 2: Push to GitHub

1. Create a new repository on GitHub
2. Push this code to your repository:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

## Step 3: Connect to Netlify

1. Go to [Netlify](https://netlify.com) and sign in
2. Click "Add new site" → "Import an existing project"
3. Select "GitHub" and authorize Netlify
4. Choose your repository
5. Configure the build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist/public`
   - **Functions directory**: `netlify/functions`

## Step 4: Configure Environment Variables

In Netlify, go to **Site settings** → **Environment variables** and add:

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgres://user:pass@host/db?sslmode=require` |
| `JWT_SECRET` | Secret key for JWT tokens (generate a random 32+ character string) | `your-super-secret-key-here-make-it-long` |
| `ADMIN_EMAILS` | Comma-separated list of admin email addresses | `admin@example.com,teacher@school.edu` |
| `VAPID_PUBLIC_KEY` | Web Push public key (see below) | `BEl62i...` |
| `VAPID_PRIVATE_KEY` | Web Push private key (see below) | `UUxI4o...` |

### Generating VAPID Keys

Run this command to generate VAPID keys for push notifications:

```bash
npx web-push generate-vapid-keys
```

Copy both the public and private keys to your environment variables.

## Step 5: Initialize the Database

After your first deployment, you need to create the database tables. You can do this by:

1. Connect to your database using a tool like [pgAdmin](https://www.pgadmin.org/) or the Neon console
2. Run the schema creation SQL (you can export this from Drizzle)

Or, if you have access to the deployed function, trigger a database push:

```bash
# From your local machine with DATABASE_URL set
npm run db:push
```

## Step 6: Deploy

1. Click "Deploy site" in Netlify
2. Wait for the build to complete
3. Your app will be live at `https://your-site-name.netlify.app`

## Custom Domain (Optional)

1. In Netlify, go to **Domain settings**
2. Click "Add custom domain"
3. Follow the instructions to configure your DNS

## Updating the App

Simply push changes to your GitHub repository:

```bash
git add .
git commit -m "Your changes"
git push
```

Netlify will automatically rebuild and deploy.

## Troubleshooting

### "Database connection failed"
- Check your `DATABASE_URL` environment variable
- Make sure your database allows connections from Netlify's IP addresses
- For Neon, ensure SSL is enabled (`?sslmode=require` in the connection string)

### "JWT token invalid"
- Make sure `JWT_SECRET` is set in environment variables
- The secret should be the same across all deployments

### "Push notifications not working"
- Verify VAPID keys are correctly set
- Both public and private keys must be from the same key pair

### "Admin features not accessible"
- Add your email to `ADMIN_EMAILS` environment variable
- Log out and log back in after adding your email

## Local Development

To run locally with the production database:

```bash
# Set environment variables
export DATABASE_URL="your-database-url"
export JWT_SECRET="your-secret"

# Start development server
npm run dev
```

## Architecture

- **Frontend**: React + Vite (static files served from `dist/public`)
- **Backend**: Express.js wrapped as Netlify Functions
- **Database**: PostgreSQL (Neon recommended)
- **Authentication**: JWT tokens with email/password login
