# SnappTest - Real-Time UX Feedback Marketplace

SnappTest is an on-demand UX testing marketplace that delivers real human feedback to founders in minutes — not days. Get instant insights on your prototypes, products, and user flows from a global pool of vetted testers.

## Features

### For Founders
- **Instant Test Creation**: Upload prototype links, add questions, and launch tests in minutes
- **Three Test Types**: Quick Pulse (text responses), Video Walkthrough, Deep-Dive sessions
- **Real-Time Responses**: Watch feedback arrive as testers complete your test
- **AI-Powered Insights**: Get automated summaries with key findings and recommendations
- **Smart Segmentation**: Target specific user demographics and device types
- **Subscription Plans**: Free, Starter, Pro, and Team tiers

### For Testers
- **Quick Microtasks**: Complete tests in 1-10 minutes
- **Instant Payouts**: Earn $3-$60 per test with fast payment processing
- **Quality Scoring**: Build reputation through consistent, high-quality responses
- **Flexible Availability**: Take tests whenever you're available
- **Mobile-Friendly**: Complete tests on any device

### Core Functionality
- **Authentication**: Role-based access (Founder/Tester/Admin)
- **Test Marketplace**: Real-time test matching and distribution
- **Response Collection**: Text, video, and screen recording support
- **AI Summaries**: Automated insight generation
- **Payment System**: Integrated transaction tracking and payouts
- **Quality Control**: Tester scoring and fraud prevention

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ installed
- pnpm package manager (or npm/yarn)
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd SnappTest
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables:

Create a `.env.local` file in the root directory with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

4. Set up the database:

- Go to your Supabase project dashboard
- Navigate to the SQL Editor
- Copy and run the contents of `lib/supabase/schema.sql`
- This will create all necessary tables, indexes, and security policies

5. Run the development server:
```bash
pnpm dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
├── app/                          # Next.js app directory
│   ├── auth/                    # Authentication pages
│   │   ├── signin/              # Sign in page
│   │   └── signup/              # Sign up page
│   ├── founder/                 # Founder-specific pages
│   │   ├── dashboard/           # Founder dashboard
│   │   └── tests/               # Test management
│   ├── tester/                  # Tester-specific pages
│   │   └── dashboard/           # Tester dashboard
│   ├── marketplace/             # Test marketplace
│   │   └── [id]/               # Test detail page
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Home page
│   └── globals.css             # Global styles
├── components/                  # React components
│   └── Navbar.tsx              # Navigation component
├── contexts/                    # React contexts
│   └── AuthContext.tsx         # Authentication context
├── lib/                        # Library code
│   ├── supabase/               # Supabase configuration
│   │   ├── client.ts           # Client-side Supabase client
│   │   ├── server.ts           # Server-side Supabase client
│   │   └── schema.sql          # Database schema
│   └── types/                  # TypeScript types
│       └── database.types.ts   # Database type definitions
└── public/                     # Static assets
```

## Database Schema

### Core Tables

1. **profiles**
   - User accounts with role (founder/tester/admin)
   - Subscription tier and status for founders

2. **tester_profiles**
   - Extended tester information
   - Demographics, device info, quality scores
   - Segmentation tags and availability status

3. **tests**
   - Test configurations (quick_pulse, video_walkthrough, deep_dive)
   - Status tracking and target configuration
   - Segmentation filters and pricing

4. **test_questions**
   - Questions for structured tests
   - Multiple question types (text, rating, multiple_choice)

5. **test_responses**
   - Tester submissions with completion tracking
   - Device info, quality ratings, and payment status

6. **response_answers**
   - Individual answers to test questions

7. **response_videos**
   - Video recordings for video walkthrough tests

8. **ai_summaries**
   - AI-generated insights and recommendations
   - Key findings, friction points, sentiment scores

9. **transactions**
   - Financial records for all payments and payouts

10. **credit_balances**
    - Founder credit pack balances

### Storage Buckets

- **test-assets**: Founder uploads (prototypes, screenshots)
- **response-videos**: Tester video recordings
- **response-screenshots**: Tester screenshots

## Usage Guide

### As a Founder

1. **Sign Up**: Create an account and select "Founder" role (starts on Free tier)
2. **Create Test**: 
   - Choose test type (Quick Pulse, Video Walkthrough, or Deep-Dive)
   - Upload prototype link or screenshots
   - Add 3-5 questions
   - Set target demographics (optional)
3. **Launch Test**: Pay and activate your test
4. **Watch Responses Arrive**: Real-time notifications as testers respond
5. **Review Insights**: 
   - Read individual responses
   - View AI-generated summary
   - Export results as PDF/CSV
6. **Upgrade**: Subscribe for unlimited tests and priority features

### As a Tester

1. **Sign Up**: Create an account and select "Tester" role
2. **Complete Profile**: 
   - Add demographics
   - Specify devices you use
   - Set availability status
3. **Browse Tests**: View available tests with time estimates and payouts
4. **Accept Test**: Start a test that matches your profile
5. **Complete Task**: 
   - For Quick Pulse: Answer 3-5 questions (1-5 min)
   - For Video: Record screen + audio walkthrough (8-12 min)
   - For Deep-Dive: Join 30-min live session
6. **Get Paid**: Receive payout instantly after founder approval
7. **Build Score**: Maintain high quality for more test opportunities

## Security Features

- Row Level Security (RLS) policies on all tables
- Authenticated access required for sensitive operations
- Role-based authorization (Client/Tester)
- Secure file storage with access policies

## Development

### Available Scripts

```bash
# Development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Run linter
pnpm lint
```

### Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key (public) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (private) |

## Roadmap (90 Days)

### Phase 1 - Weeks 1-4 (MVP Core) ✅ COMPLETED
- [x] Database schema refactoring
- [x] TypeScript types update
- [x] Authentication with role-based access
- [x] Tester onboarding flow
- [x] Quick Pulse test creation
- [x] Test response submission
- [x] Basic payout system
- [x] Stripe integration (ready to activate)
- [x] File upload functionality
- [x] Real-time dashboard for founders
- [x] Quality scoring system

### Phase 2 - Weeks 5-8 (AI & Video) 🚧 IN PROGRESS
- [x] AI summary generation (OpenAI/Gemini) - ready to activate
- [x] Tester segmentation filters
- [x] Quality scoring automation
- [ ] Video walkthrough tests
- [ ] Screen recording integration
- [ ] Admin dashboard
- [ ] Export functionality (PDF/CSV)

### Phase 3 - Weeks 9-12 (Scale & Monetize)
- [ ] Subscription plans (Starter/Pro/Team)
- [ ] Deep-dive live sessions
- [ ] Advanced analytics
- [ ] Referral program
- [ ] Credit packs
- [ ] Email notifications
- [ ] Real-time WebSocket updates

## Future Enhancements

- Mobile apps (iOS/Android)
- Real-time websocket updates
- Advanced fraud detection
- Tester certification program
- White-label enterprise solution
- API for third-party integrations
- Multi-language support
- Video transcription and analysis

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the MIT License.

## Support

For support, please open an issue in the GitHub repository or contact the development team.

---

Built with ❤️ using Next.js and Supabase
