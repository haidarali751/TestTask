# Material Request Tracker (MatTrack)

## 🚀 Features

### Core Features

- **Material Request Management**: Create, read, update, and delete material requests
- **Status Workflow**: Track requests through pending → approved/rejected → fulfilled
- **Priority Levels**: Categorize requests by urgency (low, medium, high, urgent)
- **Filtering & Search**: Filter by status, priority, and search by material name
- **Project Assignment**: Organize requests by construction projects

### Export & Reporting

- **CSV Export**: Export all requests to CSV format
- **Excel Export**: Excel-compatible export with BOM encoding
- **Summary Reports**: Generate summary statistics by status, priority, and project

## 🛠️ Tech Stack

- **Frontend**: React 18+ with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with shadcn-ui components
- **State Management**: React Query (@tanstack/react-query)
- **Forms**: React Hook Form + Zod validation
- **Database**: Supabase (PostgreSQL with Row Level Security)
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Notifications**: Sonner

## 📦 Installation

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd frontend
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Set up environment variables**
   \`\`\`bash
   cp .env.example .env
   \`\`\`

   Edit `.env` and add your Supabase credentials:
   \`\`\`
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   \`\`\`

4. **Set up the database**

   Run the SQL schema in `../supabase/schema.sql` in your Supabase SQL editor.

5. **Start the development server**
   \`\`\`bash
   npm run dev
   \`\`\`

## 🗃️ Database Schema

The application uses the following main tables:

- **companies**: Multi-tenant support for organizations
- **projects**: Construction projects
- **user_profiles**: Extended user information
- **material_requests**: Core table for material requests
- **material_request_status_history**: Audit trail for status changes

All tables are protected by Row Level Security (RLS) ensuring users can only access data from their company.

## 🎨 UI/UX Features

- **Dark Mode**: Modern dark theme with gradient accents
- **Responsive Design**: Works on desktop and tablet devices
- **Loading States**: Skeleton loaders for better perceived performance
- **Optimistic Updates**: Instant UI feedback for status changes
- **Error Handling**: User-friendly error messages
- **Animations**: Smooth fade-in and slide animations

## 📁 Project Structure

\`\`\`
frontend/
├── src/
│ ├── components/
│ │ ├── layout/ # Layout components
│ │ ├── material-requests/ # Feature-specific components
│ │ └── ui/ # shadcn-ui components
│ ├── hooks/ # Custom React hooks
│ │ ├── useAuth.ts
│ │ ├── useMaterialRequests.ts
│ │ └── useProjects.ts
│ ├── lib/ # Utilities and helpers
│ │ ├── supabase.ts
│ │ ├── csvExport.ts
│ │ └── utils.ts
│ ├── pages/ # Page components
│ ├── types/ # TypeScript types
│ ├── App.tsx
│ └── main.tsx
├── package.json
└── README.md
\`\`\`

## 🔑 Key Design Decisions

1. **Custom Hooks Pattern**: All data fetching is encapsulated in custom hooks for reusability and testing
2. **Optimistic Updates**: Status changes update the UI immediately for better UX
3. **Type Safety**: Full TypeScript coverage with generated database types
4. **Component Composition**: Small, focused components that compose together

## 🧪 AI Usage Documentation

This project was built with AI assistance (Claude/ChatGPT). The AI was used for:

- Creating routes
- Designing pages
- Creating this documentation

## 🔧 Development

\`\`\`bash

# Start dev server

npm run dev

# Build for production

npm run build

# Preview production build

npm run preview

# Lint code

npm run lint
\`\`\`

## 📄 License

MIT License
