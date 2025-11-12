# Deployment Guide for Workbnb

This guide will help you deploy the Workbnb application to production using Render for the backend and Netlify for the frontend.

## 🚀 Backend Deployment (Render)

### Step 1: Prepare Backend for Deployment

1. **Update package.json scripts** (already done):
   ```json
   {
     "scripts": {
       "start": "node server.js",
       "dev": "nodemon server.js"
     }
   }
   ```

2. **Create render.yaml** (optional):
   ```yaml
   services:
     - type: web
       name: workbnb-backend
       env: node
       plan: free
       buildCommand: npm install
       startCommand: npm start
       envVars:
         - key: NODE_ENV
           value: production
         - key: MONGODB_URI
           fromDatabase:
             name: workbnb-db
             property: connectionString
   ```

### Step 2: Deploy to Render

1. **Sign up/Login to Render**:
   - Go to [render.com](https://render.com)
   - Sign up or login with GitHub

2. **Create a New Web Service**:
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select your repository

3. **Configure the Service**:
   - **Name**: `workbnb-backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Root Directory**: `backend`

4. **Set Environment Variables**:
   ```env
   NODE_ENV=production
   PORT=10000
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/workbnb
   JWT_SECRET=your_production_jwt_secret_here
   JWT_EXPIRE=7d
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   RAZORPAY_KEY_ID=your_razorpay_key_id
   RAZORPAY_KEY_SECRET=your_razorpay_key_secret
   EMAIL_FROM=noreply@workbnb.com
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   ```

5. **Deploy**:
   - Click "Create Web Service"
   - Wait for deployment to complete
   - Note the service URL (e.g., `https://workbnb-backend.onrender.com`)

### Step 3: Setup MongoDB Atlas

1. **Create MongoDB Atlas Account**:
   - Go to [mongodb.com/atlas](https://mongodb.com/atlas)
   - Create a free account

2. **Create a Cluster**:
   - Choose "Free Tier" (M0)
   - Select a region close to your users
   - Create cluster

3. **Configure Database Access**:
   - Go to "Database Access"
   - Add a new database user
   - Create a username and password
   - Set permissions to "Read and write to any database"

4. **Configure Network Access**:
   - Go to "Network Access"
   - Add IP Address
   - Add `0.0.0.0/0` for all IPs (or specific IPs for security)

5. **Get Connection String**:
   - Go to "Clusters"
   - Click "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password

## 🌐 Frontend Deployment (Netlify)

### Step 1: Prepare Frontend for Deployment

1. **Update API URL**:
   - Create `frontend/.env.production`:
   ```env
   REACT_APP_API_URL=https://your-backend-url.onrender.com/api
   ```

2. **Update netlify.toml** (already created):
   ```toml
   [build]
     base = "frontend"
     publish = "build"
     command = "npm run build"

   [build.environment]
     NODE_VERSION = "18"
     REACT_APP_API_URL = "https://your-backend-url.onrender.com/api"

   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```

### Step 2: Deploy to Netlify

1. **Sign up/Login to Netlify**:
   - Go to [netlify.com](https://netlify.com)
   - Sign up or login with GitHub

2. **Create a New Site**:
   - Click "New site from Git"
   - Connect your GitHub repository
   - Select your repository

3. **Configure Build Settings**:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/build`

4. **Set Environment Variables**:
   - Go to "Site settings" → "Environment variables"
   - Add:
   ```
   REACT_APP_API_URL=https://your-backend-url.onrender.com/api
   ```

5. **Deploy**:
   - Click "Deploy site"
   - Wait for deployment to complete
   - Your site will be available at a random URL

6. **Custom Domain** (Optional):
   - Go to "Domain settings"
   - Add your custom domain
   - Configure DNS settings

## 🔧 Post-Deployment Setup

### Step 1: Seed Production Database

1. **Access your backend server**:
   ```bash
   # SSH into your Render service or use their console
   ```

2. **Run seed script**:
   ```bash
   cd backend
   npm run seed
   ```

### Step 2: Test the Application

1. **Test Backend API**:
   - Visit: `https://your-backend-url.onrender.com/api/health`
   - Should return: `{"status":"OK","message":"Workbnb API is running"}`

2. **Test Frontend**:
   - Visit your Netlify URL
   - Try registering a new user
   - Test workspace search and booking

### Step 3: Configure Payment Gateway

1. **Razorpay Setup**:
   - Go to [razorpay.com](https://razorpay.com)
   - Create account and get API keys
   - Update environment variables in Render

2. **Test Payments**:
   - Use Razorpay test mode
   - Test with test cards: `4111 1111 1111 1111`

## 🔒 Security Considerations

### Environment Variables
- Never commit `.env` files to Git
- Use strong, unique secrets for production
- Regularly rotate API keys and secrets

### Database Security
- Use strong database passwords
- Restrict network access to specific IPs
- Enable MongoDB Atlas security features

### API Security
- Enable CORS for your frontend domain only
- Use HTTPS in production
- Implement rate limiting
- Monitor for suspicious activity

## 📊 Monitoring and Maintenance

### Backend Monitoring
- Monitor Render service health
- Set up alerts for downtime
- Monitor database performance
- Check logs regularly

### Frontend Monitoring
- Monitor Netlify build status
- Set up error tracking (Sentry)
- Monitor Core Web Vitals
- Check for broken links

### Regular Maintenance
- Update dependencies regularly
- Monitor security vulnerabilities
- Backup database regularly
- Test payment flows monthly

## 🚨 Troubleshooting

### Common Issues

1. **Build Failures**:
   - Check environment variables
   - Verify Node.js version compatibility
   - Check for missing dependencies

2. **API Connection Issues**:
   - Verify CORS settings
   - Check API URL configuration
   - Verify backend is running

3. **Database Connection Issues**:
   - Check MongoDB connection string
   - Verify network access settings
   - Check database user permissions

4. **Payment Issues**:
   - Verify Razorpay API keys
   - Check webhook configurations
   - Test with sandbox mode

### Getting Help
- Check Render and Netlify documentation
- Review application logs
- Test locally with production environment variables
- Contact support if needed

## 📈 Scaling Considerations

### Backend Scaling
- Upgrade Render plan for better performance
- Implement caching (Redis)
- Use CDN for static assets
- Consider microservices architecture

### Database Scaling
- Upgrade MongoDB Atlas plan
- Implement database indexing
- Use read replicas for read-heavy workloads
- Consider database sharding

### Frontend Scaling
- Implement service workers for offline support
- Use CDN for static assets
- Implement lazy loading
- Optimize bundle size

---

**Your Workbnb application is now live! 🎉**

- **Backend**: `https://your-backend-url.onrender.com`
- **Frontend**: `https://your-app-name.netlify.app`
- **Admin Panel**: `https://your-app-name.netlify.app/admin`
