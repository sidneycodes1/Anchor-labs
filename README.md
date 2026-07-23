# AnchorLab

Prove it happened. Prove it hasn't changed.

A DeSci provenance/trust web app using the Vera Anchor SDK for cryptographic evidence generation and verification.

## Overview

AnchorLab enables researchers and developers to:
- Create cryptographic evidence from files, text, or JSON data
- Track evidence history with a Trust Timeline
- Verify evidence integrity with tamper tests
- Generate PDF certificates for evidence

## Tech Stack

### Frontend
- **Next.js 15** (App Router, TypeScript strict mode)
- **Tailwind CSS** with custom design tokens
- **shadcn/ui** components
- **Privy** for authentication (email + magic link)
- **TanStack Query** for data fetching
- **Lucide React** for icons
- **React Dropzone** for file uploads
- **pdf-lib** for certificate generation

### Backend
- **Next.js API Routes** for server-side logic
- **FastAPI** microservice for Vera Anchor SDK integration
- **Supabase** (PostgreSQL) for database and storage

### Database
- **PostgreSQL** via Supabase
- Row Level Security (RLS) policies
- Insert-only guarantee for evidence records

## Project Structure

```
anchorlab/
├── apps/
│   ├── web/                 # Next.js frontend application
│   │   ├── src/
│   │   │   ├── app/        # Next.js App Router pages
│   │   │   ├── components/ # React components
│   │   │   ├── lib/        # Utilities (Supabase client)
│   │   │   └── server/     # Server-side API routes
│   │   └── package.json
│   └── anchor-service/     # FastAPI microservice
│       ├── main.py
│       └── requirements.txt
├── supabase/
│   └── migrations/         # Database schema migrations
├── package.json           # Root workspace configuration
└── vercel.json           # Vercel deployment configuration
```

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.11+
- Supabase account
- Privy account

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd anchorlab
```

2. Install dependencies:
```bash
npm install
cd apps/web
npm install
cd ../anchor-service
pip install -r requirements.txt
```

3. Set up environment variables:
```bash
cp apps/web/.env.local.example apps/web/.env.local
```

Edit `.env.local` with your credentials:
```env
# Privy
NEXT_PUBLIC_PRIVY_APP_ID=your_privy_app_id
PRIVY_APP_SECRET=your_privy_app_secret

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Hash Factory (server-only)
HF_API_KEY=your_hf_api_key
HF_BASE_URL=https://hfapi.veraanchor.com
HF_ORG_UUID=your_hf_org_uuid

# FastAPI Service
FASTAPI_SERVICE_URL=http://127.0.0.1:8001
```

4. Set up the database:
```bash
# Run migrations in Supabase SQL Editor
# https://app.supabase.com/project/_/sql

# Execute in order:
# 1. supabase/migrations/001_initial_schema.sql
# 2. supabase/migrations/002_rls_policies.sql
# 3. supabase/migrations/003_revoke_anchor_events_mutations.sql
```

5. Create Supabase Storage bucket:
- Go to Storage → New bucket
- Name: `uploads`
- Make it **Private**

### Development

Start the development servers:

```bash
# Terminal 1 - FastAPI service
cd apps/anchor-service
python main.py

# Terminal 2 - Next.js app
cd apps/web
npm run dev
```

The app will be available at:
- Next.js: http://localhost:3000
- FastAPI: http://127.0.0.1:8001

## Features

### Authentication
- Email + magic link authentication via Privy
- Automatic user upsert to database
- Protected routes for authenticated users

### Evidence Generation
- **File Upload**: Upload PDF, TXT, JSON, PNG, JPG files (max 10MB)
- **Text Input**: Plain text evidence creation
- **JSON Input**: Structured data evidence with validation
- Automatic file cleanup after evidence generation

### Trust Timeline
- Chronological display of all evidence events
- Status indicators (local_only, pending_submit, submitted, failed)
- Certificate generation buttons
- Material kind icons (file, text, json)

### Verification
- Tamper test via evidence ID
- Cryptographic proof verification
- Verification record creation
- Match/mismatch results

### Certificates
- PDF certificate generation
- Evidence details and timestamps
- Certificate issued tracking

## Database Schema

### Tables

- **users**: Privy identity mirror
- **organizations**: Organization management with Hash Factory UUID
- **projects**: Project metadata with status tracking
- **anchor_events**: Append-only evidence records
- **verifications**: Tamper test results

### Security

- Row Level Security (RLS) enabled on all tables
- Insert-only guarantee on `anchor_events` (UPDATE/DELETE revoked)
- Service role bypasses RLS for server operations
- Public read policies for public projects only

## API Routes

### Next.js API Routes

- `GET /api/health` - Health check
- `POST /api/upload` - File upload to Supabase Storage
- `DELETE /api/upload/cleanup` - Delete uploaded file
- `POST /api/anchor/create` - Create anchor event
- `GET /api/anchor/events` - Fetch anchor events
- `POST /api/verify` - Verify evidence integrity
- `POST /api/certificate/generate` - Generate PDF certificate
- `POST /api/auth/upsert-user` - Upsert user to database

### FastAPI Routes

- `GET /health` - Health check
- Future: Vera Anchor SDK integration endpoints

## Design Tokens

```css
--color-primary: #1A2A44;
--color-accent: #006D77;
--color-background: #F8F4F0;
--color-text: #111827;
--color-success: #1E4D3A;
--color-warning: #9C6644;
--color-mismatch: #9F2A2A;
--font-sans: 'Inter', sans-serif;
--font-mono: 'Geist Mono', monospace;
--radius: 10px;
--space-1: 16px;
--space-2: 24px;
--space-3: 32px;
```

## Deployment

### Vercel Deployment

1. Push code to GitHub
2. Import project in Vercel
3. Configure environment variables
4. Deploy

Environment variables required:
- `NEXT_PUBLIC_PRIVY_APP_ID`
- `PRIVY_APP_SECRET`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `HF_API_KEY`
- `HF_ORG_UUID`
- `FASTAPI_SERVICE_URL`

## Security Considerations

- **Never expose** `PRIVY_APP_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, or `HF_API_KEY` client-side
- All Vera Anchor SDK calls happen only inside the FastAPI microservice
- Supabase RLS enforced on every table
- `anchor_events` is insert-only at the database level
- Uploaded files live only in temporary `uploads` bucket and are deleted immediately

## License

MIT

## Contributing

Contributions welcome! Please follow the phased implementation plan and ensure all tests pass.
