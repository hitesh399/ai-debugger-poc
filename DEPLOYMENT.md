# 🚀 Deployment Guide

Production deployment instructions for AI Debugger POC.

---

## 📋 Pre-Deployment Checklist

Before deploying to production, verify:

```
Code Quality:
[ ] All tests passing
[ ] No console.log in production code
[ ] TypeScript compiles without errors
[ ] No API keys in source code
[ ] Git history is clean

Configuration:
[ ] .env properly configured
[ ] NODE_ENV=production
[ ] OPENAI_API_KEY is valid and has quota
[ ] GitHub/GitLab tokens set (if using PR creation)
[ ] Database backups configured

Infrastructure:
[ ] Server has Node.js 18+
[ ] 2GB+ RAM available
[ ] 2GB+ disk space
[ ] HTTPS certificate (for production URL)
[ ] Database backup strategy
[ ] Monitoring/logging configured

Security:
[ ] No exposed secrets
[ ] CORS properly configured
[ ] Rate limiting implemented
[ ] Input validation on all endpoints
[ ] Regular security updates scheduled
```

---

## 🏢 Production Deployment Options

### Option 1: Traditional Server (AWS EC2, DigitalOcean, etc.)

#### Step 1: Prepare Server

```bash
# SSH into server
ssh user@server-ip

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs git nginx

# Create app user
sudo useradd -m -s /bin/bash ai-debugger
sudo su - ai-debugger

# Clone repository
git clone <your-repo-url>
cd ai-debugger-poc
```

#### Step 2: Install & Configure

```bash
# Install dependencies
cd backend && npm ci --production
cd ../frontend && npm run build

# Create .env
cat > backend/.env << EOF
OPENAI_API_KEY=sk-your-key-here
GITHUB_TOKEN=ghp_your-token
NODE_ENV=production
EOF

# Set permissions
chmod 600 backend/.env
```

#### Step 3: Setup Process Manager

```bash
# Install PM2 (keeps app running)
sudo npm install -g pm2

# Start app
pm2 start backend/server.js --name "ai-debugger" --instances 2

# Make it restart on boot
pm2 startup
pm2 save

# Monitor
pm2 monit
```

#### Step 4: Setup Nginx Reverse Proxy

```bash
# Create Nginx config
sudo cat > /etc/nginx/sites-available/ai-debugger << 'EOF'
upstream ai_debugger {
  server localhost:3001;
  server localhost:3002;
}

server {
  listen 80;
  server_name your-domain.com;
  client_max_body_size 10M;

  # Redirect HTTP to HTTPS
  return 301 https://$server_name$request_uri;
}

server {
  listen 443 ssl http2;
  server_name your-domain.com;

  ssl_certificate /path/to/cert.pem;
  ssl_certificate_key /path/to/key.pem;

  location / {
    proxy_pass http://localhost:5173;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }

  location /api/ {
    proxy_pass http://ai_debugger;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
  }
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/ai-debugger \
  /etc/nginx/sites-enabled/ai-debugger

# Test & restart
sudo nginx -t
sudo systemctl restart nginx
```

#### Step 5: Enable HTTPS

```bash
# Using Certbot (Let's Encrypt)
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com

# Certbot will auto-update Nginx config
```

### Option 2: Docker

#### Step 1: Create Dockerfile

```dockerfile
# Dockerfile
FROM node:18-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y git && rm -rf /var/lib/apt/lists/*

# Copy and install backend
COPY backend/package*.json ./backend/
RUN cd backend && npm ci --production

# Copy and install frontend
COPY frontend/package*.json ./frontend/
RUN cd frontend && npm ci --production && npm run build

# Copy source code
COPY backend/ ./backend/
COPY frontend/dist/ ./frontend/dist/

# Create analytics directory
RUN mkdir -p .ai-debugger-analytics

# Expose ports
EXPOSE 3001 3002

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3001/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Run
CMD ["node", "backend/server.js"]
```

#### Step 2: Create docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3001:3001"
      - "3002:3002"
    environment:
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - GITHUB_TOKEN=${GITHUB_TOKEN}
      - NODE_ENV=production
    volumes:
      - ./data:/app/.ai-debugger-analytics
    restart: unless-stopped
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

  nginx:
    image: nginx:latest
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./certs:/etc/nginx/certs
    depends_on:
      - app
    restart: unless-stopped
```

#### Step 3: Deploy with Docker

```bash
# Build image
docker build -t ai-debugger:latest .

# Run container
docker run -d \
  -e OPENAI_API_KEY=sk-... \
  -e GITHUB_TOKEN=ghp_... \
  -e NODE_ENV=production \
  -p 3001:3001 \
  -p 3002:3002 \
  -v data:/app/.ai-debugger-analytics \
  --restart unless-stopped \
  --name ai-debugger \
  ai-debugger:latest

# Check logs
docker logs -f ai-debugger

# Stop
docker stop ai-debugger
docker rm ai-debugger
```

### Option 3: Heroku

#### Step 1: Prepare Repository

```bash
# Create Procfile
cat > Procfile << 'EOF'
web: cd backend && node server.js
EOF

# Create .env for Heroku
# (Don't commit, add via dashboard)
```

#### Step 2: Deploy

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create your-app-name

# Set environment variables
heroku config:set OPENAI_API_KEY=sk-...
heroku config:set GITHUB_TOKEN=ghp_...
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# View logs
heroku logs --tail

# Open app
heroku open
```

### Option 4: AWS Lambda (Serverless)

#### Step 1: Install Serverless Framework

```bash
npm install -g serverless
npm install --save-dev serverless-offline serverless-plugin-tracing
```

#### Step 2: Create serverless.yml

```yaml
service: ai-debugger

provider:
  name: aws
  region: us-east-1
  runtime: nodejs18.x
  environment:
    OPENAI_API_KEY: ${env:OPENAI_API_KEY}
    GITHUB_TOKEN: ${env:GITHUB_TOKEN}

functions:
  api:
    handler: backend/server.handler
    events:
      - http:
          path: /{proxy+}
          method: ANY
          cors: true
      - http:
          path: /
          method: ANY
          cors: true

plugins:
  - serverless-offline
  - serverless-plugin-tracing
```

#### Step 3: Deploy

```bash
# Configure AWS credentials
aws configure

# Deploy
serverless deploy

# Get endpoint
serverless info

# View logs
serverless logs -f api
```

---

## 🔍 Monitoring & Maintenance

### Application Monitoring

```bash
# With PM2
pm2 monit
pm2 logs
pm2 save

# With Docker
docker stats
docker logs -f ai-debugger
```

### System Monitoring

```bash
# CPU & Memory
top
htop

# Disk usage
df -h
du -sh .ai-debugger-analytics/

# Network
netstat -an | grep :3001
```

### Logging Setup

```bash
# Create log rotation
cat > /etc/logrotate.d/ai-debugger << 'EOF'
/var/log/ai-debugger/*.log {
  daily
  rotate 7
  compress
  delaycompress
  notifempty
  create 0640 ai-debugger ai-debugger
  sharedscripts
}
EOF

# Apply
logrotate -v /etc/logrotate.d/ai-debugger
```

### Performance Monitoring

```javascript
// Add to backend/server.js
setInterval(() => {
  const usage = process.memoryUsage();
  console.log('Memory:', {
    heapUsed: Math.round(usage.heapUsed / 1024 / 1024) + ' MB',
    heapTotal: Math.round(usage.heapTotal / 1024 / 1024) + ' MB'
  });
}, 60000);
```

---

## 🔒 Security Hardening

### Environment Variables

```bash
# Never commit .env
# Use environment-specific files

# Production
# Set via provider dashboard/CLI, not files

# Rotation strategy
# - Rotate keys monthly
# - Update immediately if compromised
# - Monitor usage patterns
```

### API Rate Limiting

```javascript
// Add to backend/server.js
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/analyze-error', limiter);
app.use('/auto-fix', limiter);
```

### CORS Configuration

```javascript
// Production CORS
app.use(cors({
  origin: ['https://your-domain.com', 'https://app.your-domain.com'],
  credentials: true
}));
```

### Input Validation

```javascript
// Validate all inputs
app.post('/analyze-error', (req, res) => {
  const { error, stack, filePath } = req.body;
  
  // Validate types
  if (typeof error !== 'string') {
    return res.status(400).json({ error: 'Invalid error format' });
  }
  
  if (typeof stack !== 'string') {
    return res.status(400).json({ error: 'Invalid stack format' });
  }
  
  // Validate length
  if (error.length > 10000 || stack.length > 50000) {
    return res.status(400).json({ error: 'Input too large' });
  }
  
  // Process...
});
```

---

## 📊 Analytics & Backup

### Data Backup

```bash
# Manual backup
tar -czf backup-$(date +%Y%m%d).tar.gz .ai-debugger-analytics/

# Automated backup (cron)
# Add to crontab
0 2 * * * tar -czf /backups/ai-debugger-$(date +\%Y\%m\%d).tar.gz \
  /app/.ai-debugger-analytics/

# Restore from backup
tar -xzf backup-20230612.tar.gz
```

### Analytics Export

```bash
# Export errors as CSV
node -e "
const fs = require('fs');
const data = JSON.parse(fs.readFileSync('.ai-debugger-analytics/errors.json'));
const csv = data.errors.map(e => 
  \`\${e.id},\${e.error},\${e.classification.category},\${e.autoFixApplied}\`
).join('\\n');
fs.writeFileSync('errors.csv', csv);
"

# Upload to S3 or cloud storage
aws s3 cp errors.csv s3://your-bucket/
```

### Metrics Dashboard

```bash
# View metrics
cat .ai-debugger-analytics/metrics.json | jq '.metrics'

# Check database size
du -sh .ai-debugger-analytics/

# Check error count
grep -o '"id"' .ai-debugger-analytics/errors.json | wc -l
```

---

## 🚨 Troubleshooting Production Issues

### Issue 1: High Memory Usage

**Cause**: Analytics database growing too large

**Fix**:
```javascript
// Reduce max errors
export const ERRORS_DB_SIZE = 500; // Changed from 1000

// Or manually clean old errors
const fs = require('fs');
const data = JSON.parse(fs.readFileSync('.ai-debugger-analytics/errors.json'));
data.errors = data.errors.slice(-500); // Keep last 500
fs.writeFileSync('.ai-debugger-analytics/errors.json', JSON.stringify(data));
```

### Issue 2: API Response Slow

**Cause**: LLM response time

**Fix**:
```javascript
// Add caching for similar errors
const cache = new Map();

if (cache.has(errorHash)) {
  return cache.get(errorHash);
}

const result = await callLLM(prompt);
cache.set(errorHash, result);
return result;
```

### Issue 3: Disk Space Low

**Cause**: Analytics data consuming too much space

**Fix**:
```bash
# Compress old analytics
gzip .ai-debugger-analytics/*.json

# Delete old errors
find .ai-debugger-analytics -name "*.json" -mtime +30 -delete

# Or archive to S3
aws s3 sync .ai-debugger-analytics s3://your-bucket/archive/
```

---

## 🔄 Deployment Checklist

Before production deployment:

```
Pre-Deployment:
[ ] Code reviewed and tested
[ ] Dependencies updated
[ ] .env configured for production
[ ] OpenAI API key has sufficient quota
[ ] Database backups working
[ ] Monitoring configured
[ ] Logging configured
[ ] Security headers set

Deployment:
[ ] Build successful
[ ] No errors during startup
[ ] Health checks passing
[ ] APIs responding normally
[ ] Frontend loading correctly

Post-Deployment:
[ ] Monitor metrics for 1 hour
[ ] Check error logs
[ ] Verify analytics recording
[ ] Test error tracking end-to-end
[ ] Performance metrics acceptable
[ ] No security issues detected
[ ] Backup/restore tested

Ongoing:
[ ] Daily health checks
[ ] Weekly log review
[ ] Monthly security audit
[ ] Quarterly performance review
[ ] Annual penetration test
```

---

## 📈 Scaling Considerations

As usage grows:

```
Phase 1 (Current):
- Single server (2GB RAM)
- JSON file storage
- Suitable for: < 10k errors/month

Phase 2 (1000s users):
- Load balancer + 2-3 servers
- PostgreSQL database
- Redis caching
- Suitable for: 100k+ errors/month

Phase 3 (10000s users):
- Kubernetes cluster
- MongoDB sharding
- Message queue (RabbitMQ/Kafka)
- Microservices architecture
- Suitable for: 1M+ errors/month
```

---

## 🎯 Post-Deployment

After successful deployment:

1. **Monitor** - Watch metrics for 24 hours
2. **Document** - Record deployment details
3. **Test** - Run full test suite
4. **Backup** - Verify backups working
5. **Alert** - Setup notifications for issues
6. **Schedule** - Plan regular maintenance

---

## 📞 Emergency Procedures

### If Service Goes Down

```bash
# 1. Check status
pm2 status
docker ps -a

# 2. Check logs
pm2 logs ai-debugger
docker logs ai-debugger

# 3. Restart service
pm2 restart ai-debugger
# or
docker restart ai-debugger

# 4. If restart fails:
# - Check disk space: df -h
# - Check memory: free -h
# - Check errors: tail -50 logs/error.log

# 5. If still down:
# - Rollback to previous version
# - Deploy from backup
# - Contact support
```

### If Database Corrupted

```bash
# 1. Restore from backup
tar -xzf /backups/ai-debugger-$(date +%Y%m%d).tar.gz

# 2. Verify data
cat .ai-debugger-analytics/errors.json | jq . > /dev/null

# 3. Restart service
pm2 restart ai-debugger
```

---

**Deployment complete!** 🎉

For issues or questions, refer to troubleshooting section or review logs.
