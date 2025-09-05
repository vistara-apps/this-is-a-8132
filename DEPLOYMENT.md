# RemixRights Hub - Deployment Guide

This guide covers the complete deployment process for RemixRights Hub, from setting up the backend services to deploying the frontend application.

## 🏗️ Architecture Overview

RemixRights Hub uses a modern serverless architecture:

- **Frontend**: React SPA deployed on Vercel/Netlify
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Payments**: Stripe
- **AI Services**: OpenAI API
- **Storage**: Pinata (IPFS)

## 📋 Prerequisites

Before deploying, ensure you have accounts and access to:

- [Supabase](https://supabase.com) - Database and authentication
- [Stripe](https://stripe.com) - Payment processing
- [OpenAI](https://openai.com) - AI services
- [Pinata](https://pinata.cloud) - IPFS storage
- [Vercel](https://vercel.com) or [Netlify](https://netlify.com) - Frontend hosting

## 🗄️ Database Setup (Supabase)

### 1. Create Supabase Project

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - Name: `remixrights-hub`
   - Database Password: Generate a strong password
   - Region: Choose closest to your users

### 2. Configure Database Schema

1. Navigate to SQL Editor in your Supabase dashboard
2. Copy the entire contents of `src/database/schema.sql`
3. Paste and execute the SQL script
4. Verify all tables are created successfully

### 3. Configure Authentication

1. Go to Authentication > Settings
2. Configure email templates (optional)
3. Set up OAuth providers if needed
4. Configure redirect URLs:
   - Site URL: `https://your-domain.com`
   - Redirect URLs: `https://your-domain.com/auth/callback`

### 4. Set Row Level Security

The schema includes RLS policies, but verify they're enabled:

1. Go to Authentication > Policies
2. Ensure all tables have appropriate policies
3. Test with a test user account

### 5. Get API Keys

From Settings > API:
- Copy the `Project URL`
- Copy the `anon public` key
- Store the `service_role` key securely (for backend operations)

## 💳 Stripe Setup

### 1. Create Stripe Account

1. Sign up at [Stripe Dashboard](https://dashboard.stripe.com)
2. Complete account verification
3. Switch to Test mode for development

### 2. Create Products and Prices

Create subscription products:

```bash
# Creator Plan
stripe products create \
  --name="Creator Plan" \
  --description="Full library access with 10 licenses per month"

stripe prices create \
  --product=prod_XXXXXXXXXX \
  --unit-amount=1900 \
  --currency=usd \
  --recurring[interval]=month \
  --lookup-key=creator_monthly

# Pro Plan
stripe products create \
  --name="Pro Plan" \
  --description="Unlimited licenses with custom licensing and API access"

stripe prices create \
  --product=prod_XXXXXXXXXX \
  --unit-amount=4900 \
  --currency=usd \
  --recurring[interval]=month \
  --lookup-key=pro_monthly
```

### 3. Configure Webhooks

1. Go to Developers > Webhooks
2. Add endpoint: `https://your-domain.com/api/webhooks/stripe`
3. Select events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`

### 4. Get API Keys

From Developers > API keys:
- Copy Publishable key (starts with `pk_`)
- Copy Secret key (starts with `sk_`) - keep secure

## 🤖 OpenAI Setup

### 1. Create OpenAI Account

1. Sign up at [OpenAI Platform](https://platform.openai.com)
2. Add payment method
3. Set usage limits

### 2. Generate API Key

1. Go to API Keys section
2. Create new secret key
3. Copy and store securely (starts with `sk-`)

### 3. Configure Usage Limits

Set appropriate usage limits to control costs:
- Monthly budget limit
- Rate limits per model
- Usage alerts

## 📁 Pinata Setup (IPFS)

### 1. Create Pinata Account

1. Sign up at [Pinata](https://pinata.cloud)
2. Choose appropriate plan
3. Verify email

### 2. Generate API Keys

1. Go to API Keys section
2. Create new key with permissions:
   - `pinFileToIPFS`
   - `pinJSONToIPFS`
   - `unpin`
3. Copy API Key and Secret

### 3. Configure Gateway

Set up custom gateway (optional):
1. Go to Gateways section
2. Create dedicated gateway
3. Configure custom domain

## 🚀 Frontend Deployment

### Option 1: Vercel Deployment

#### 1. Connect Repository

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "New Project"
3. Import your GitHub repository
4. Configure build settings:
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`

#### 2. Environment Variables

Add all environment variables in Vercel dashboard:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-key
VITE_OPENAI_API_KEY=sk-your-openai-key
VITE_PINATA_API_KEY=your-pinata-api-key
VITE_PINATA_SECRET_KEY=your-pinata-secret-key
VITE_APP_NAME=RemixRights Hub
VITE_APP_URL=https://your-domain.vercel.app
```

#### 3. Deploy

1. Click "Deploy"
2. Wait for build to complete
3. Test the deployment

#### 4. Custom Domain (Optional)

1. Go to Project Settings > Domains
2. Add your custom domain
3. Configure DNS records
4. Update environment variables with new domain

### Option 2: Netlify Deployment

#### 1. Build Locally

```bash
npm run build
```

#### 2. Deploy to Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Deploy
netlify deploy --prod --dir=dist
```

#### 3. Environment Variables

Add environment variables in Netlify dashboard:
- Go to Site Settings > Environment Variables
- Add all required variables

#### 4. Configure Redirects

Create `public/_redirects` file:

```
/*    /index.html   200
```

## 🔧 Backend API Setup (Optional)

For production, you may want to create backend endpoints for:
- Stripe webhook handling
- OpenAI API calls (to hide API keys)
- Advanced analytics

### Example Vercel API Routes

Create `api/` directory in your project:

```javascript
// api/stripe/webhook.js
export default async function handler(req, res) {
  // Handle Stripe webhooks
  // Update user subscription status in Supabase
}

// api/openai/search.js
export default async function handler(req, res) {
  // Proxy OpenAI requests to hide API key
}
```

## 🔒 Security Configuration

### 1. Environment Variables

Never commit API keys to version control:
- Use `.env` files locally
- Set environment variables in deployment platform
- Use different keys for development/production

### 2. CORS Configuration

Configure CORS in Supabase:
1. Go to Settings > API
2. Add your domain to CORS origins
3. Test API access from your domain

### 3. Content Security Policy

Add CSP headers to your deployment:

```javascript
// vercel.json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://api.openai.com https://*.supabase.co https://api.stripe.com https://api.pinata.cloud;"
        }
      ]
    }
  ]
}
```

## 📊 Monitoring and Analytics

### 1. Error Tracking

Add error tracking service:
- Sentry
- LogRocket
- Bugsnag

### 2. Performance Monitoring

Monitor application performance:
- Vercel Analytics
- Google Analytics
- Custom analytics via Supabase

### 3. Uptime Monitoring

Set up uptime monitoring:
- Pingdom
- UptimeRobot
- StatusPage

## 🧪 Testing Deployment

### 1. Functionality Tests

Test all major features:
- [ ] User registration/login
- [ ] Asset browsing and search
- [ ] Project creation
- [ ] Attribution generation
- [ ] Subscription upgrade
- [ ] Custom licensing requests

### 2. Performance Tests

- [ ] Page load times
- [ ] API response times
- [ ] Database query performance
- [ ] Image/asset loading

### 3. Security Tests

- [ ] Authentication flows
- [ ] Authorization checks
- [ ] API endpoint security
- [ ] Data validation

## 🔄 CI/CD Pipeline

### GitHub Actions Example

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run tests
        run: npm test
        
      - name: Build
        run: npm run build
        env:
          VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}
          # ... other environment variables
          
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
```

## 🚨 Troubleshooting

### Common Issues

1. **Build Failures**
   - Check environment variables
   - Verify all dependencies are installed
   - Check for TypeScript errors

2. **API Connection Issues**
   - Verify API keys are correct
   - Check CORS configuration
   - Test API endpoints individually

3. **Authentication Problems**
   - Check Supabase auth configuration
   - Verify redirect URLs
   - Test with different browsers

4. **Payment Issues**
   - Verify Stripe keys (test vs live)
   - Check webhook configuration
   - Test with Stripe test cards

### Debug Commands

```bash
# Check build locally
npm run build
npm run preview

# Test API connections
curl -H "apikey: YOUR_SUPABASE_KEY" https://your-project.supabase.co/rest/v1/assets

# Verify environment variables
echo $VITE_SUPABASE_URL
```

## 📞 Support

For deployment issues:

1. Check the troubleshooting section above
2. Review service-specific documentation
3. Create an issue in the repository
4. Contact the development team

---

**Next Steps**: After successful deployment, consider setting up monitoring, analytics, and automated backups for a production-ready application.
