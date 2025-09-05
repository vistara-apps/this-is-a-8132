# RemixRights Hub

**Find, License, and Attribute Content for Your Remixes**

RemixRights Hub is a comprehensive platform for creators to discover and legally use existing content for their remixes, while ensuring proper attribution. Built with React, Supabase, and modern web technologies.

## 🚀 Features

### Core Features
- **Curated Remix-Ready Asset Library**: Searchable database of pre-cleared audio, video, and image assets
- **Smart Attribution Tool**: Automated attribution generation for various platforms (YouTube, Instagram, TikTok, etc.)
- **Automated Licensing Gateway**: Streamlined process for requesting custom licenses for content not in the library

### Advanced Features
- **AI-Powered Search**: Semantic search using OpenAI embeddings for better asset discovery
- **Project Management**: Organize assets into projects with full CRUD operations
- **Subscription Management**: Tiered subscription system with Stripe integration
- **IPFS Storage**: Decentralized metadata storage using Pinata
- **Real-time Authentication**: Secure user authentication with Supabase Auth
- **Usage Analytics**: Track user interactions and asset usage

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks and context
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library
- **React Hook Form** - Performant form handling
- **React Hot Toast** - Elegant toast notifications

### Backend & Services
- **Supabase** - Backend-as-a-Service (Database, Auth, Storage)
- **Stripe** - Payment processing and subscription management
- **OpenAI API** - AI-powered search and content generation
- **Pinata** - IPFS storage for decentralized metadata

### Database
- **PostgreSQL** - Robust relational database via Supabase
- **Row Level Security** - Fine-grained access control
- **Real-time subscriptions** - Live data updates

## 📋 Prerequisites

Before running this project, make sure you have:

- Node.js 18+ installed
- A Supabase account and project
- A Stripe account (for payments)
- An OpenAI API key (for AI features)
- A Pinata account (for IPFS storage)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/vistara-apps/this-is-a-8132.git
cd this-is-a-8132
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Copy the environment template and fill in your values:

```bash
cp .env.example .env
```

Edit `.env` with your actual API keys and configuration:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

# Stripe Configuration
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-publishable-key

# OpenAI Configuration
VITE_OPENAI_API_KEY=sk-your-openai-api-key

# Pinata Configuration
VITE_PINATA_API_KEY=your-pinata-api-key
VITE_PINATA_SECRET_KEY=your-pinata-secret-key
```

### 4. Database Setup

Run the SQL schema in your Supabase project:

1. Go to your Supabase dashboard
2. Navigate to the SQL Editor
3. Copy and paste the contents of `src/database/schema.sql`
4. Execute the SQL to create all tables and policies

### 5. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 📊 Database Schema

The application uses a comprehensive PostgreSQL schema with the following main entities:

- **Users** - User profiles and subscription information
- **Assets** - Media assets available for licensing
- **Projects** - User projects containing licensed assets
- **License Agreements** - Licensing contracts between users and assets
- **Attribution Templates** - Customizable attribution formats
- **Licensing Requests** - Custom licensing requests via the gateway
- **Usage Analytics** - User interaction tracking

See `src/database/schema.sql` for the complete schema definition.

## 🔧 Configuration

### Subscription Tiers

The application supports three subscription tiers:

1. **Free** - Limited access to free assets, basic attribution tools
2. **Creator ($19/mo)** - Full library access, 10 licenses/month, advanced tools
3. **Pro ($49/mo)** - Unlimited licenses, custom licensing, API access

### API Integration

The app integrates with multiple APIs:

- **Supabase** - Database, authentication, and storage
- **Stripe** - Payment processing and subscription management
- **OpenAI** - AI-powered search and content generation
- **Pinata** - IPFS storage for decentralized metadata

## 🎨 Design System

The application uses a consistent design system built with Tailwind CSS:

### Colors
- **Primary**: Blue (`hsl(220 80% 50%)`)
- **Accent**: Green (`hsl(140 60% 50%)`)
- **Background**: Light gray (`hsl(220 10% 98%)`)
- **Surface**: White (`hsl(220 10% 100%)`)

### Typography
- **Display**: `text-5xl font-bold`
- **H1**: `text-4xl font-semibold`
- **H2**: `text-3xl font-semibold`
- **Body**: `text-base font-normal leading-7`

### Components
All components follow the design system and are fully responsive.

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

### Deploy to Vercel

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Deploy to Netlify

1. Build the project: `npm run build`
2. Deploy the `dist` folder to Netlify
3. Set environment variables in Netlify dashboard

## 📝 API Documentation

### Authentication

The app uses Supabase Auth for user management:

```javascript
import { authService } from './services/api.js'

// Sign up
await authService.signUp(email, password, userData)

// Sign in
await authService.signIn(email, password)

// Sign out
await authService.signOut()
```

### Asset Management

```javascript
import { assetService } from './services/api.js'

// Get assets with filters
const assets = await assetService.getAssets({
  type: 'audio',
  search: 'upbeat',
  licenseType: 'free'
})

// AI-powered search
const results = await assetService.searchAssetsWithAI(query, userId)
```

### Project Management

```javascript
import { projectService } from './services/api.js'

// Create project
const project = await projectService.createProject(userId, projectData)

// Add asset to project
await projectService.addAssetToProject(projectId, assetId)
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:

- Create an issue in this repository
- Contact the development team
- Check the documentation in the `docs/` folder

## 🔮 Roadmap

### Upcoming Features
- [ ] Mobile app (React Native)
- [ ] Advanced AI recommendations
- [ ] Blockchain-based licensing
- [ ] Multi-language support
- [ ] Advanced analytics dashboard
- [ ] API for third-party integrations

### Version History
- **v1.0.0** - Initial release with core features
- **v1.1.0** - AI-powered search and enhanced attribution
- **v1.2.0** - Automated licensing gateway
- **v2.0.0** - Complete PRD implementation (current)

---

Built with ❤️ by the RemixRights Hub team
