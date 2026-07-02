# Deployment Guide - Holographic AI Assistant

## Quick Start

### Local Development
```bash
# Install dependencies
pnpm install

# Start development server
pnpm run dev

# Open browser
open http://localhost:3000
```

### Production Build
```bash
# Build for production
pnpm run build

# Start production server
pnpm start

# Server runs on http://localhost:3000
```

---

## Vercel Deployment

### One-Click Deploy
1. Push code to GitHub
2. Go to [Vercel Dashboard](https://vercel.com/dashboard)
3. Click "Add New Project"
4. Select your repository
5. Deploy with default settings

### Environment Variables for Vercel
Add these in **Settings > Environment Variables**:

```
NEXT_PUBLIC_BACKEND_URL=ws://your-backend-domain:8000
NEXT_PUBLIC_API_URL=https://your-api-domain
NEXT_PUBLIC_PERSONA_API_KEY=your-persona-plex-key
NEXT_PUBLIC_SPEECH_API_KEY=your-speech-api-key
```

### Custom Domain
1. In Vercel dashboard, go to Settings > Domains
2. Add your custom domain
3. Follow DNS configuration steps

---

## Docker Deployment

### Build Docker Image
```bash
# Create Dockerfile if not exists
cat > Dockerfile << 'EOF'
FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

# Copy application
COPY . .

# Build
RUN pnpm run build

# Expose port
EXPOSE 3000

# Start
CMD ["pnpm", "start"]
EOF

# Build image
docker build -t holographic-ai:latest .

# Run container
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_BACKEND_URL=ws://backend:8000 \
  holographic-ai:latest
```

### Docker Compose
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_BACKEND_URL: ws://backend:8000
      NEXT_PUBLIC_API_URL: https://api.example.com
    depends_on:
      - backend
  
  backend:
    image: your-backend:latest
    ports:
      - "8000:8000"
```

---

## Backend Setup (Optional but Recommended)

### PersonaPlex Integration
The app works with PersonaPlex backend for voice cloning:

```typescript
// Backend WebSocket server (pseudocode)
import WebSocket from 'ws';

const wss = new WebSocket.Server({ port: 8000 });

wss.on('connection', (ws) => {
  ws.on('message', async (data) => {
    // Parse audio chunks
    // Apply PersonaPlex voice/role conditioning
    // Generate response
    // Stream back audio chunks
  });
});
```

### Audio Processing Requirements
- Input: Int16 PCM at 16kHz
- Output: Int16 PCM at 16kHz with viseme markers
- Latency: <500ms recommended
- Throughput: Real-time streaming

---

## Database Integration (Optional)

### Neon PostgreSQL Setup
```bash
# Add environment variables
DATABASE_URL=postgresql://user:password@db.neon.tech/db_name
```

### Supabase Setup
```bash
# Add environment variables
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

---

## Configuration Guide

### LLM Configuration
Create `.env.local`:
```
# Gemini (default)
NEXT_PUBLIC_LLM_MODEL=gemini-2.0-flash
NEXT_PUBLIC_GEMINI_API_KEY=your-key

# Or OpenAI
# NEXT_PUBLIC_LLM_MODEL=gpt-4o
# OPENAI_API_KEY=your-key

# Or Custom
# NEXT_PUBLIC_LLM_MODEL=custom
# NEXT_PUBLIC_CUSTOM_LLM_URL=https://your-api.com
```

### Voice Provider Configuration
```
# Google TTS (default)
NEXT_PUBLIC_VOICE_PROVIDER=google
GOOGLE_CLOUD_TTS_KEY=your-key

# Or ElevenLabs
# NEXT_PUBLIC_VOICE_PROVIDER=elevenlabs
# ELEVENLABS_API_KEY=your-key
```

### Messaging Gateway
```
# Slack
SLACK_BOT_TOKEN=xoxb-...
SLACK_SIGNING_SECRET=...

# Discord
DISCORD_TOKEN=...
DISCORD_CLIENT_ID=...

# Telegram
TELEGRAM_BOT_TOKEN=...
```

---

## Monitoring & Logs

### Local Debugging
```bash
# Enable debug mode
DEBUG=* pnpm run dev

# Check console logs
# Monitor network requests in browser DevTools
```

### Production Monitoring
1. **Vercel Analytics:**
   - Go to Vercel dashboard
   - View real-time logs and analytics

2. **Error Tracking:**
   - Connect to Sentry
   - Add environment variable: `SENTRY_DSN=your-dsn`

3. **Performance Monitoring:**
   - Use Vercel Web Vitals
   - Monitor Core Web Vitals in dashboard

---

## Security Checklist

- [ ] Environment variables set in production
- [ ] CORS configured correctly
- [ ] API keys rotated
- [ ] HTTPS enforced
- [ ] Rate limiting enabled
- [ ] Input validation implemented
- [ ] SQL injection protection enabled
- [ ] XSS protection configured
- [ ] CSRF tokens validated
- [ ] Secrets not in git history

### Enable Security Headers
```typescript
// In next.config.ts
export default {
  headers: async () => [
    {
      source: '/(.*)',
      headers: [
        {
          key: 'Content-Security-Policy',
          value: "default-src 'self'",
        },
        {
          key: 'X-Frame-Options',
          value: 'DENY',
        },
      ],
    },
  ],
};
```

---

## Performance Optimization

### Image Optimization
- All images are automatically optimized by Next.js
- Use `next/image` component

### Code Splitting
- Automatic route-based code splitting
- Lazy load components with `dynamic()`

```typescript
import dynamic from 'next/dynamic';

const AgentHub = dynamic(() => import('@/components/agent-hub'), {
  loading: () => <div>Loading...</div>,
});
```

### Database Query Optimization
- Use proper indexes
- Implement query caching
- Monitor slow queries

### WebSocket Optimization
- Connection pooling
- Message batching
- Compression enabled

---

## Scaling Considerations

### Horizontal Scaling
1. Use load balancer (Vercel handles this)
2. Deploy multiple instances
3. Share session state (Redis recommended)

### Vertical Scaling
1. Increase server resources
2. Optimize database queries
3. Cache frequently accessed data

### CDN Setup
1. Vercel CDN (automatic)
2. Or configure Cloudflare
3. Cache static assets

---

## Troubleshooting

### WebSocket Connection Issues
```
Error: WebSocket connection failed
```
**Solution:** 
- Check backend URL in environment variables
- Ensure backend is running
- Check firewall/proxy settings

### Audio Streaming Issues
```
Error: Failed to get user media
```
**Solution:**
- Request microphone permission
- Check browser permissions
- Ensure HTTPS in production

### Agent Execution Issues
```
Error: Agent timeout
```
**Solution:**
- Increase timeout in settings (default: 30s)
- Check agent configuration
- Monitor backend logs

### Performance Issues
```
FCP/LCP high, animation jank
```
**Solution:**
- Run `pnpm run build` with `ANALYZE=true`
- Check bundle size
- Optimize images
- Enable compression

---

## Maintenance

### Regular Tasks
- [ ] Review logs weekly
- [ ] Update dependencies monthly
- [ ] Rotate API keys quarterly
- [ ] Backup database regularly
- [ ] Monitor performance metrics
- [ ] Review security updates

### Updating Dependencies
```bash
# Check for updates
pnpm outdated

# Update patch versions
pnpm update

# Update to latest
pnpm upgrade

# Check for vulnerabilities
pnpm audit
```

### Database Backups
```bash
# For Neon PostgreSQL
pg_dump "postgresql://user:password@db.neon.tech/db_name" > backup.sql

# Restore from backup
psql "postgresql://user:password@db.neon.tech/db_name" < backup.sql
```

---

## Support & Resources

- **Documentation:** See README.md
- **Issues:** GitHub Issues
- **Discord:** [Join community](https://discord.gg/...)
- **Email:** support@example.com

---

## Version History

- **v1.0.0** (July 2, 2026) - Initial release
  - Multi-agent orchestration
  - Full-duplex speech streaming
  - PersonaPlex voice cloning
  - Advanced agent hub dashboard

---

## License

This project is licensed under MIT License. See LICENSE file for details.
