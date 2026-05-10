# Deployment Guide

This guide covers various deployment options for the Anxiety Monitor application.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Build for Production](#build-for-production)
- [Deployment Options](#deployment-options)
- [Environment Variables](#environment-variables)
- [Post-Deployment](#post-deployment)

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Git
- Deployment platform account (if using cloud services)

## Build for Production

1. **Install dependencies** (if not already done):
```bash
npm install
```

2. **Create production build**:
```bash
npm run build
```

This creates an optimized `build/` directory with all assets minified and bundled.

3. **Test the production build locally** (optional):
```bash
npx serve -s build
```

## Deployment Options

### 1. Netlify (Recommended)

**Quick Deploy:**
1. Push your code to GitHub
2. Go to [Netlify](https://app.netlify.com)
3. Click "Add new site" → "Import an existing project"
4. Connect your GitHub repository
5. Configure build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `build`
6. Click "Deploy site"

**Custom Domain:**
- Purchase domain through Netlify or connect existing domain
- Configure DNS settings as provided by Netlify

### 2. Vercel

**Quick Deploy:**
1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Configure:
   - **Framework Preset**: Create React App
   - **Build Command**: `npm run build`
   - **Output Directory**: `build`
6. Click "Deploy"

### 3. GitHub Pages

1. **Install gh-pages**:
```bash
npm install --save-dev gh-pages
```

2. **Update package.json**:
```json
{
  "homepage": "https://yourusername.github.io/anxiety-fresh",
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d build"
  }
}
```

3. **Deploy**:
```bash
npm run deploy
```

4. Access at: `https://yourusername.github.io/anxiety-fresh`

### 4. AWS S3 + CloudFront

**S3 Setup:**
1. Create S3 bucket
2. Enable static website hosting
3. Upload `build/` contents
4. Set bucket policy for public read

**CloudFront (CDN):**
1. Create CloudFront distribution
2. Set origin to S3 bucket
3. Configure default cache behavior
4. Set up custom domain (optional)

### 5. Docker Deployment

1. **Create Dockerfile**:
```dockerfile
# Build stage
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

2. **Build and run**:
```bash
docker build -t anxiety-monitor .
docker run -p 80:80 anxiety-monitor
```

### 6. Traditional Web Hosting

1. **Build the project**:
```bash
npm run build
```

2. **Upload files**:
   - Upload contents of `build/` directory to your web host
   - Ensure `index.html` is in the root directory

3. **Configure server**:
   - Set up SPA routing (all routes to index.html)
   - Enable gzip compression
   - Configure caching headers

## Environment Variables

Create a `.env.production` file for production:

```env
REACT_APP_API_URL=https://api.yourdomain.com
REACT_APP_WS_URL=wss://api.yourdomain.com
REACT_APP_SENSOR_UPDATE_INTERVAL=3000
```

**Important**: Variables must start with `REACT_APP_` to be available in the React app.

## Post-Deployment

### 1. Verify Deployment

- Check that the application loads correctly
- Test all major features (login, dashboard, breathing exercises)
- Verify responsive design on mobile devices
- Check browser console for errors

### 2. Performance Optimization

- Enable compression (gzip/brotli)
- Configure CDN caching
- Optimize images and assets
- Monitor Core Web Vitals

### 3. Security

- Enable HTTPS
- Set up security headers
- Configure CORS if using APIs
- Regular dependency updates

### 4. Monitoring

- Set up error tracking (Sentry, LogRocket)
- Monitor performance (Google Lighthouse, WebPageTest)
- Set up uptime monitoring
- Configure analytics (Google Analytics)

### 5. SEO (if applicable)

- Update meta tags in `public/index.html`
- Submit sitemap to search engines
- Configure robots.txt
- Set up structured data

## Troubleshooting

### Blank Page After Deployment

- Check browser console for errors
- Verify `homepage` in package.json (for GitHub Pages)
- Check build output for errors
- Ensure all assets are uploaded

### Routing Issues

- Configure server to handle SPA routing
- All routes should point to `index.html`
- Check `.htaccess` or nginx configuration

### API Connection Issues

- Verify API URL in environment variables
- Check CORS configuration
- Ensure API is accessible from deployment domain
- Review network requests in browser dev tools

## Maintenance

### Regular Updates

```bash
# Check for updates
npm outdated

# Update dependencies
npm update

# Audit for security vulnerabilities
npm audit
npm audit fix
```

### Backup Strategy

- Keep git repository updated
- Backup configuration files
- Document any custom server configurations
- Maintain rollback procedure

## Support

For deployment issues:
- Check platform-specific documentation
- Review deployment logs
- Search existing issues
- Create new issue with details

---

**Happy Deploying! 🚀**