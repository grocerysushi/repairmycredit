# CreditBoost

A modern web application that helps young adults repair their credit scores through automated dispute letters and credit improvement tracking.

![CreditBoost](https://img.shields.io/badge/Next.js-15.0-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?style=flat-square&logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-Latest-green?style=flat-square&logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?style=flat-square&logo=tailwind-css)

## Features

### 📊 Credit Report Analysis
- Upload or manually input credit report data
- Automatically scan for common errors (incorrect accounts, wrong payment history, outdated information, identity errors)
- Highlight potential dispute items with severity ratings
- Secure file storage with Supabase Storage

### ✉️ Automated Dispute Letter Generation
- Create personalized, legally-compliant dispute letters for each identified error
- Support disputes for all three bureaus (Equifax, Experian, TransUnion)
- Include proper formatting with user details, account information, and dispute reasoning
- Generate letters in PDF format ready for mailing or email
- FCRA-compliant templates with legal notices

### 📈 Bureau Tracking Dashboard
- Track dispute status for each bureau separately
- Set reminders for 30-day response deadlines
- Log correspondence and responses
- Visual timeline of dispute progress
- Real-time status updates

### 🎯 Credit Improvement Plan
- Generate personalized step-by-step improvement plans based on user's credit profile
- Include actionable tips (payment reminders, utilization targets, account age strategies)
- Progress tracking with score improvement projections
- Educational content about credit factors
- Interactive milestone tracking

### 🏠 User Dashboard
- Clean, modern UI optimized for mobile and desktop
- Overview of credit health metrics
- Active disputes summary
- Next action items and recommendations
- Quick access to all features

### 👨‍💼 Admin Panel
- System-wide analytics dashboard
- User management and monitoring
- All disputes overview across users
- Success rate tracking
- System health monitoring
- Granular permissions system

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Custom components with shadcn/ui design patterns
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **File Storage**: Supabase Storage
- **PDF Generation**: jsPDF
- **State Management**: React Hooks + Zustand
- **Form Handling**: React Hook Form + Zod validation

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Supabase account and project

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd repairmycredit
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

4. Set up Supabase database:

- Go to your Supabase project dashboard
- Navigate to the SQL Editor
- Run the SQL commands from `supabase/schema.sql` to create tables, indexes, RLS policies, and triggers

5. Set up Supabase Storage:

Create two storage buckets in your Supabase project:

**credit-reports bucket:**
- Go to Storage in Supabase Dashboard
- Create a new bucket named `credit-reports`
- Set it to private
- Add the following policies:
  - Allow authenticated users to upload: `(bucket_id = 'credit-reports' AND auth.uid() = owner)`
  - Allow authenticated users to read their own files: `(bucket_id = 'credit-reports' AND auth.uid() = owner)`

**dispute-letters bucket:**
- Create a new bucket named `dispute-letters`
- Set it to private
- Add policy to allow authenticated users to read their own files

6. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Admin Setup

To set up admin access for system management:

1. Run the admin SQL setup:
   - Open Supabase SQL Editor
   - Run the contents of `supabase/admin-setup.sql`

2. Create an admin account:
   - Sign up at `/auth/signup` with your admin email
   - Or use default: `admin@creditboost.com` / `Admin123!`

3. Grant admin privileges (in Supabase SQL Editor):
```sql
UPDATE profiles SET role = 'admin'
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'your-admin@email.com');

INSERT INTO admin_users (user_id, permissions)
VALUES (
    (SELECT id FROM auth.users WHERE email = 'your-admin@email.com'),
    '{"all": true, "manage_users": true, "view_analytics": true}'::jsonb
);
```

4. Access admin panel at: `http://localhost:3000/admin`

For detailed admin setup instructions, see `ADMIN_SETUP.md` or `CREDENTIALS.md`.

## Database Schema

The application uses the following main tables:

- **profiles**: User profile information (name, address, SSN last 4, etc.)
- **credit_reports**: Uploaded credit report data and metadata
- **dispute_items**: Identified errors and dispute information
- **dispute_letters**: Generated dispute letters for each bureau
- **bureau_tracking**: Track status and responses from credit bureaus
- **improvement_plans**: Personalized credit improvement recommendations and milestones

All tables have Row Level Security (RLS) enabled to ensure users can only access their own data.

## User Flow

1. **Sign Up / Login**: Create an account using Supabase Auth
2. **Complete Profile**: Add personal information in Settings (required for dispute letters)
3. **Upload Credit Report**: Upload report files or manually input data
4. **Review Errors**: System automatically identifies potential errors
5. **Generate Letters**: Create customized dispute letters for selected bureaus
6. **Download & Mail**: Print, sign, and mail letters via certified mail
7. **Track Progress**: Monitor bureau responses and dispute status
8. **Follow Improvement Plan**: Complete recommended actions to boost credit score

## Project Structure

```
repairmycredit/
├── app/
│   ├── auth/           # Authentication pages (login, signup, callback)
│   ├── dashboard/      # Main dashboard and features
│   │   ├── disputes/   # Dispute management
│   │   ├── improvement/# Improvement plans
│   │   ├── settings/   # User settings
│   │   └── upload/     # Credit report upload
│   ├── globals.css     # Global styles
│   ├── layout.tsx      # Root layout
│   └── page.tsx        # Landing page
├── components/
│   ├── dashboard/      # Dashboard-specific components
│   └── ui/            # Reusable UI components
├── lib/
│   ├── supabase/      # Supabase client configuration
│   ├── utils.ts       # Utility functions
│   └── dispute-letter-templates.ts # Letter templates
├── types/
│   ├── database.ts    # Supabase database types
│   └── index.ts       # Application types
├── supabase/
│   └── schema.sql     # Database schema and RLS policies
└── middleware.ts      # Authentication middleware
```

## Features in Detail

### Dispute Letter Generation

Letters are generated following FCRA (Fair Credit Reporting Act) guidelines and include:

- Professional formatting
- User's complete contact information
- Detailed account and error information
- Legal references to FCRA sections
- Proper bureau addresses
- Request for investigation within 30 days
- Instructions for follow-up

### Security & Privacy

- **Row Level Security (RLS)**: All database tables have RLS policies ensuring users only access their own data
- **Encrypted Storage**: Sensitive user data is encrypted at rest
- **Secure Authentication**: Powered by Supabase Auth with email verification
- **No Third-Party Sharing**: User data is never shared with external parties
- **FCRA Compliance**: All dispute processes follow Fair Credit Reporting Act guidelines

### Improvement Plan Features

The improvement plan includes recommendations across 5 credit score categories:

1. **Payment History (35%)**: Payment reminders and on-time payment strategies
2. **Credit Utilization (30%)**: Balance reduction and utilization targets
3. **Credit History Length (15%)**: Account age management
4. **Credit Mix (10%)**: Diversification strategies
5. **New Credit (10%)**: Hard inquiry management

## Legal Disclaimer

CreditBoost provides tools to help users understand and dispute errors on their credit reports. We cannot guarantee specific results or credit score improvements. Users are responsible for verifying the accuracy of all information before submitting disputes. This tool should not be considered legal advice.

The Fair Credit Reporting Act (FCRA) gives consumers the right to dispute inaccurate information on their credit reports. Credit bureaus must investigate disputes within 30 days.

## Development

### Building for Production

```bash
npm run build
npm run start
```

### Linting

```bash
npm run lint
```

## Deployment

This application can be deployed to:

- **Vercel** (recommended for Next.js)
- **Netlify**
- **AWS Amplify**
- Any platform supporting Next.js

Make sure to:
1. Set environment variables in your deployment platform
2. Update Supabase Auth redirect URLs
3. Configure CORS settings if needed

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues, questions, or feature requests, please open an issue on GitHub.

## License

This project is licensed under the MIT License.

## Acknowledgments

- Built with Next.js and Supabase
- UI components inspired by shadcn/ui
- Icons by Lucide React
- FCRA compliance guidelines referenced from Consumer Financial Protection Bureau

---

Built with ❤️ to help young adults take control of their financial future.
