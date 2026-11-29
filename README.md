# 🚂 RailAI Tracker

**AI-Powered Indian Railways PNR Monitoring & Notification Platform**

A production-grade, enterprise-scale application that intelligently monitors Indian Railways PNR status, predicts confirmation chances using AI, and delivers instant multi-channel notifications.

---

## 🏗️ Architecture Overview

```
┌────────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                                 │
│   Next.js 14 Frontend (SSR + CSR) · Mobile Responsive · PWA        │
└────────────────────────────┬───────────────────────────────────────┘
                              │ HTTPS/WSS
┌────────────────────────────▼───────────────────────────────────────┐
│                       NGINX REVERSE PROXY                           │
│              Rate Limiting · SSL/TLS · Load Balancing               │
└──────┬──────────────────────────────────────────┬──────────────────┘
       │                                          │
┌──────▼──────────────┐              ┌────────────▼─────────────────┐
│   NESTJS API         │              │   STATIC ASSETS (CDN)        │
│   (REST + Swagger)  │              │   CloudFront / S3             │
│   Rate Limiting     │              └──────────────────────────────┘
│   JWT + OAuth2      │
└──────┬──────────────┘
       │
┌──────▼──────────────────────────────────────────────────────────────┐
│                      SERVICE LAYER                                   │
│                                                                      │
│  ┌───────────┐  ┌───────────┐  ┌───────────┐  ┌───────────────┐   │
│  │ PNR Module│  │ AI Module │  │  Notif.   │  │ Trains Module │   │
│  │ Monitor   │  │ LangChain │  │  Module   │  │ Schedule/Avail│   │
│  │ Scheduler │  │ OpenAI    │  │ SMS/Email │  │ Running Status│   │
│  └─────┬─────┘  └─────┬─────┘  │ WhatsApp  │  └───────────────┘   │
│        │              │        └─────┬─────┘                       │
└────────┼──────────────┼─────────────┼───────────────────────────────┘
         │              │             │
┌────────▼──────────────▼─────────────▼───────────────────────────────┐
│                      QUEUE LAYER (BullMQ + Redis)                    │
│  pnr-check queue  ·  notification-dispatch queue  ·  ai-prediction   │
└────────┬──────────────────────────────────────────────────────────────┘
         │
┌────────▼──────────────────────────────────────────────────────────────┐
│                      DATA LAYER                                        │
│  PostgreSQL (Primary)  ·  Redis (Cache + Queue)  ·  S3 (Logs/Files)  │
└────────────────────────────────────────────────────────────────────────┘
         │
┌────────▼──────────────────────────────────────────────────────────────┐
│                   EXTERNAL SERVICES                                    │
│  IRCTC/RailConnect API · Twilio · SendGrid · OpenAI · Google OAuth    │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
railai-tracker/
├── frontend/                          # Next.js 14 Frontend
│   ├── src/
│   │   ├── app/                       # App Router pages
│   │   │   ├── layout.tsx             # Root layout
│   │   │   ├── page.tsx               # Landing page
│   │   │   ├── dashboard/             # Dashboard pages
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx           # Main dashboard
│   │   │   │   ├── my-pnrs/
│   │   │   │   ├── alerts/
│   │   │   │   ├── predictions/
│   │   │   │   ├── train-status/
│   │   │   │   └── settings/
│   │   │   └── auth/
│   │   ├── components/
│   │   │   ├── ui/                    # Shared UI primitives
│   │   │   ├── landing/               # Landing page sections
│   │   │   │   ├── navbar.tsx
│   │   │   │   ├── hero-section.tsx
│   │   │   │   ├── features-section.tsx
│   │   │   │   ├── stats-section.tsx
│   │   │   │   ├── testimonials-section.tsx
│   │   │   │   ├── faq-section.tsx
│   │   │   │   └── footer.tsx
│   │   │   └── dashboard/             # Dashboard widgets
│   │   │       ├── sidebar.tsx
│   │   │       ├── topbar.tsx
│   │   │       ├── pnr-status-card.tsx
│   │   │       ├── prediction-panel.tsx
│   │   │       ├── notification-feed.tsx
│   │   │       ├── train-status-widget.tsx
│   │   │       └── add-pnr-modal.tsx
│   │   ├── types/                     # TypeScript type definitions
│   │   ├── lib/                       # Utilities
│   │   ├── hooks/                     # Custom React hooks
│   │   └── store/                     # Zustand state management
│   ├── Dockerfile
│   ├── next.config.js
│   ├── tailwind.config.ts
│   └── package.json
│
├── backend/                           # NestJS Backend API
│   ├── src/
│   │   ├── main.ts                    # Application entry point
│   │   ├── app.module.ts              # Root module
│   │   ├── config/                    # Configuration modules
│   │   │   ├── app.config.ts
│   │   │   ├── database.config.ts
│   │   │   ├── redis.config.ts
│   │   │   ├── jwt.config.ts
│   │   │   ├── notification.config.ts
│   │   │   └── ai.config.ts
│   │   ├── modules/
│   │   │   ├── auth/                  # Auth module (JWT + OAuth)
│   │   │   │   ├── auth.module.ts
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── dto/
│   │   │   │   └── strategies/        # Passport strategies
│   │   │   ├── pnr/                   # PNR tracking engine
│   │   │   │   ├── pnr.module.ts
│   │   │   │   ├── pnr.service.ts     # Core tracking logic
│   │   │   │   ├── pnr-monitor.service.ts  # Cron-based monitoring
│   │   │   │   ├── pnr-api.service.ts # Railway API integration
│   │   │   │   └── pnr.controller.ts
│   │   │   ├── notifications/         # Multi-channel notifications
│   │   │   │   ├── notifications.module.ts
│   │   │   │   ├── notifications.service.ts
│   │   │   │   ├── notifications.controller.ts
│   │   │   │   └── providers/
│   │   │   │       ├── sms.service.ts     # Twilio/MSG91/Fast2SMS
│   │   │   │       ├── email.service.ts   # SendGrid/SMTP
│   │   │   │       └── whatsapp.service.ts # Twilio/Meta WA
│   │   │   ├── ai/                    # AI prediction engine
│   │   │   │   ├── ai.module.ts
│   │   │   │   ├── ai.service.ts      # LangChain + OpenAI
│   │   │   │   ├── ai-agent.service.ts # LangChain Agent
│   │   │   │   ├── prediction-engine.service.ts # ML predictions
│   │   │   │   └── ai.controller.ts
│   │   │   ├── users/                 # User management
│   │   │   ├── trains/                # Train status/schedule
│   │   │   └── admin/                 # Admin panel APIs
│   │   ├── workers/                   # BullMQ queue workers
│   │   │   ├── pnr-check.worker.ts
│   │   │   └── notification.worker.ts
│   │   ├── queues/
│   │   │   └── queue.constants.ts
│   │   └── common/
│   │       ├── prisma/                # Database service
│   │       ├── guards/                # Auth guards
│   │       ├── decorators/            # Custom decorators
│   │       └── logger/                # Winston logging
│   ├── prisma/
│   │   └── schema.prisma              # Complete DB schema
│   ├── Dockerfile
│   ├── tsconfig.json
│   └── package.json
│
├── infra/
│   ├── docker/
│   │   └── nginx.conf                 # Production Nginx config
│   └── k8s/                           # Kubernetes manifests
│
├── .github/
│   └── workflows/
│       └── ci-cd.yml                  # GitHub Actions CI/CD
│
├── docker-compose.yml                 # Full stack local/prod setup
├── .env.example                       # Environment variables template
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Docker + Docker Compose
- PostgreSQL 16+
- Redis 7+

### Local Development

```bash
# 1. Clone and install dependencies
git clone https://github.com/your-org/railai-tracker
cd railai-tracker

# 2. Configure environment
cp .env.example .env
# Edit .env with your credentials

# 3. Start infrastructure with Docker
docker compose up postgres redis -d

# 4. Setup backend
cd backend
npm install
npx prisma migrate dev
npm run start:dev

# 5. Setup frontend (new terminal)
cd frontend
npm install
npm run dev
```

### Docker Production Deployment

```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f backend

# Run database migrations
docker compose exec backend npx prisma migrate deploy

# Scale workers (horizontal scaling)
docker compose up -d --scale backend=3
```

---

## 🔑 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Email/phone login |
| POST | `/api/v1/auth/otp/send` | Send mobile OTP |
| POST | `/api/v1/auth/otp/verify` | Verify OTP |
| GET  | `/api/v1/auth/google` | Google OAuth |
| POST | `/api/v1/auth/refresh` | Refresh JWT token |
| POST | `/api/v1/auth/logout` | Logout |

### PNR Tracking
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/pnr/track` | Start tracking PNR |
| GET  | `/api/v1/pnr` | Get all tracked PNRs |
| GET  | `/api/v1/pnr/:id` | Get PNR with full history |
| POST | `/api/v1/pnr/:id/refresh` | Force refresh PNR |
| PATCH| `/api/v1/pnr/:id/stop` | Pause monitoring |
| DELETE | `/api/v1/pnr/:id` | Remove PNR |

### AI Features
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/ai/query` | Ask AI assistant |
| POST | `/api/v1/ai/predict/:pnrId` | Generate AI prediction |

### Trains
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/trains/running-status` | Live train status |
| GET | `/api/v1/trains/schedule` | Train schedule |
| GET | `/api/v1/trains/availability` | Seat availability |
| GET | `/api/v1/trains/between-stations` | Trains between stations |
| GET | `/api/v1/trains/fare` | Fare enquiry |

📚 Full API documentation available at: `http://localhost:3001/api/docs`

---

## 🧠 AI Agent Workflow

```
Step 1: User enters PNR
         ↓
Step 2: Validate 10-digit PNR format
         ↓
Step 3: Fetch status from Railway API (cached 5 min)
         ↓
Step 4: Store in PostgreSQL with passenger details
         ↓
Step 5: Schedule monitoring job in BullMQ queue
         ↓
Step 6: Cron runs every 15 min (5 min pre-chart)
         ↓
Step 7: Compare previous vs new status
         ↓
Step 8: If changed → classify transition type
         ↓
Step 9: Generate AI explanation via LangChain + OpenAI
         ↓
Step 10: Queue notification dispatch
          ↓
Step 11: Send SMS / Email / WhatsApp / Push
          ↓
Step 12: Update dashboard via WebSocket
```

---

## 🔐 Security Architecture

- **Authentication**: JWT (15m access) + Refresh tokens (7d), rotated on use
- **Authorization**: RBAC (User, Admin, Super Admin)
- **Rate Limiting**: Tiered (10/s, 100/min, 1000/hr per IP)
- **Encryption**: TLS 1.3 in transit, AES-256 at rest (sensitive fields)
- **Input Validation**: class-validator with whitelisting
- **Audit Logging**: All sensitive operations logged with IP + user agent
- **OWASP Compliance**: Helmet.js security headers, SQL injection prevention via Prisma ORM
- **Secrets Management**: Environment variables, never committed to source

---

## 📊 Database Schema (Key Tables)

| Table | Purpose |
|-------|---------|
| `users` | User accounts with OAuth support |
| `user_sessions` | Refresh token management |
| `tracked_pnrs` | PNR tracking records |
| `pnr_passengers` | Per-passenger status |
| `pnr_status_history` | Full status change audit trail |
| `ai_predictions` | AI prediction history |
| `notification_preferences` | Per-user notification settings |
| `notification_logs` | All sent notifications |
| `audit_logs` | System-wide audit trail |

---

## 📱 Notification Channels

| Channel | Provider Options | Trigger |
|---------|-----------------|---------|
| SMS | Twilio, MSG91, Fast2SMS | Any status change |
| Email | SendGrid, AWS SES, SMTP | Any status change (HTML) |
| WhatsApp | Twilio, Meta Business API | Any status change |
| Push | Web Push API | Browser/mobile push |

---

## 🏭 Production Deployment

### AWS Architecture (Recommended)
- **ECS Fargate**: Backend + Frontend containers
- **RDS PostgreSQL**: Multi-AZ for high availability
- **ElastiCache Redis**: Cluster mode for queue + caching
- **CloudFront**: CDN for frontend assets
- **Route 53**: DNS management
- **ACM**: SSL certificates
- **CloudWatch**: Monitoring + alerting
- **Secrets Manager**: Credentials management

### Scaling Strategy
- Backend: Horizontal auto-scaling (ECS service autoscaling)
- Queue workers: Independent scaling from API
- Database: Read replicas for heavy read workloads
- Cache: Redis cluster for 100K+ concurrent users

---

## 📈 Monitoring & Observability

- **Application Logs**: Winston → CloudWatch Logs
- **Metrics**: CloudWatch custom metrics
- **Queue Monitoring**: Bull Board dashboard (port 3002)
- **Health Checks**: `/api/v1/health` endpoint
- **Error Tracking**: Sentry integration ready
- **APM**: New Relic / DataDog compatible

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/my-feature`)
3. Commit changes (`git commit -m 'feat: add my feature'`)
4. Push to branch (`git push origin feature/my-feature`)
5. Open a Pull Request

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

Built with ❤️ for Indian Railways passengers by RailAI Tracker Team.
