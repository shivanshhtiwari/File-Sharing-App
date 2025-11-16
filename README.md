# Collaborative File Sharing Web App - MERN Stack

A full-stack web application for collaborative file sharing built with the MERN stack (MongoDB, Express, React, Node.js). This application allows users to upload, download, and manage files with role-based access control and secure AWS S3 storage.

## Features

### User Roles
- **Uploader**: Can upload files and manage their uploaded content
- **Downloader**: Can browse and download files shared by uploaders

### Core Functionality
- **Authentication**: Secure JWT-based login/signup system
- **File Upload**: Direct upload to AWS S3 using pre-signed URLs
- **File Download**: Secure download via pre-signed URLs
- **File Management**: View, search, and organize files
- **Real-time Progress**: Upload progress tracking
- **Responsive Design**: Mobile-friendly interface with Tailwind CSS

### Security Features
- JWT token-based authentication
- Role-based access control
- Password hashing with bcrypt
- File validation (type and size limits)
- CORS protection
- AWS S3 secure access via pre-signed URLs

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database for metadata
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **AWS SDK v3** - S3 integration
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing

### Frontend
- **React** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Tailwind CSS** - Styling framework
- **Context API** - State management

### Infrastructure
- **AWS S3** - File storage
- **MongoDB Atlas** - Cloud database (optional)

## Project Structure
```
file-sharing-app/
├── backend/
│   ├── config/
│   │   └── s3.js                 # AWS S3 configuration
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   └── fileController.js     # File operations
│   ├── middleware/
│   │   └── auth.js               # JWT middleware
│   ├── models/
│   │   ├── User.js               # User schema
│   │   └── File.js               # File metadata schema
│   ├── routes/
│   │   ├── auth.js               # Authentication routes
│   │   └── files.js              # File management routes
│   ├── utils/
│   │   └── s3Utils.js            # S3 utility functions
│   ├── .env.example              # Environment variables template
│   ├── .gitignore
│   ├── package.json
│   └── server.js                 # Main server file
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── FileUpload.js     # File upload component
│   │   │   ├── FileList.js       # File listing component
│   │   │   ├── FileStats.js      # Statistics display
│   │   │   ├── Navbar.js        # Navigation bar
│   │   │   ├── ProtectedRoute.js # Route protection
│   │   │   └── SearchBar.js      # Search functionality
│   │   ├── context/
│   │   │   └── AuthContext.js    # Authentication context
│   │   ├── pages/
│   │   │   ├── Login.js          # Login page
│   │   │   ├── Signup.js         # Signup page
│   │   │   ├── UploaderDashboard.js # Uploader interface
│   │   │   └── DownloaderDashboard.js # Downloader interface
│   │   ├── services/
│   │   │   └── api.js            # API service layer
│   │   ├── App.js                # Main App component
│   │   ├── index.css             # Global styles
│   │   └── index.js              # Entry point
│   ├── .env.example              # Environment variables template
│   ├── .gitignore
│   ├── package.json
│   ├── postcss.config.js
│   └── tailwind.config.js
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MongoDB (local or Atlas)
- AWS S3 bucket
- Git

### 1. Clone the Repository
```bash
git clone <repository-url>
cd file-sharing-app
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration
```

#### Backend Environment Variables (.env)
```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/file-sharing-app

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# AWS S3 Configuration
AWS_ACCESS_KEY_ID=your-aws-access-key-id
AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
AWS_S3_BUCKET_NAME=your-s3-bucket-name
AWS_S3_REGION=us-east-1

# Server Configuration
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# File Upload Configuration
MAX_FILE_SIZE=104857600  # 100MB
UPLOAD_URL_EXPIRES_IN=900  # 15 minutes
DOWNLOAD_URL_EXPIRES_IN=900  # 15 minutes
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration
```

#### Frontend Environment Variables (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. AWS S3 Setup

1. Create an AWS account if you don't have one
2. Create an S3 bucket with appropriate permissions
3. Create an IAM user with programmatic access
4. Attach the following policy to your IAM user:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "s3:GetObject",
                "s3:PutObject",
                "s3:DeleteObject"
            ],
            "Resource": "arn:aws:s3:::your-bucket-name/*"
        },
        {
            "Effect": "Allow",
            "Action": [
                "s3:ListBucket"
            ],
            "Resource": "arn:aws:s3:::your-bucket-name"
        }
    ]
}
```

## Running the Application

### 1. Start MongoDB
```bash
# For local MongoDB
mongod

# Or use MongoDB Atlas (cloud)
```

### 2. Start Backend Server
```bash
cd backend
npm start
```
The backend will run on `http://localhost:5000`

### 3. Start Frontend Development Server
```bash
cd frontend
npm start
```
The frontend will run on `http://localhost:3000`

## Usage

### 1. Create Accounts
- Visit `http://localhost:3000/signup`
- Create an uploader account to upload files
- Create a downloader account to browse and download files

### 2. Login
- Use your credentials to login
- You'll be redirected to the appropriate dashboard based on your role

### 3. Uploader Features
- Upload files with drag-and-drop or file selection
- View upload progress
- Manage uploaded files (view, delete)
- See file statistics

### 4. Downloader Features
- Browse all uploaded files
- Search files by name
- Sort files by date, name, or size
- Download files securely

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `POST /api/auth/logout` - User logout
- `GET /api/auth/verify` - Verify JWT token

### Files
- `POST /api/files/upload-request` - Get upload URL
- `GET /api/files` - List all files (with pagination)
- `GET /api/files/download/:id` - Get download URL
- `GET /api/files/:id` - Get file details
- `DELETE /api/files/:id` - Delete file
- `GET /api/files/stats/overview` - Get file statistics
- `GET /api/files/my-uploads` - Get user's uploads
- `GET /api/files/search` - Search files

## Database Schema

### User Model
```javascript
{
  email: String (unique, required),
  password: String (hashed, required),
  role: String (enum: ['uploader', 'downloader']),
  createdAt: Date,
  updatedAt: Date
}
```

### File Model
```javascript
{
  fileId: String (unique, required),
  filename: String (required),
  fileType: String (required),
  size: Number (required),
  uploaderId: ObjectId (ref: 'User'),
  uploadedAt: Date (default: Date.now),
  s3Key: String (required),
  downloadCount: Number (default: 0)
}
```

## Security Considerations

- JWT tokens expire after 7 days
- Passwords are hashed using bcrypt
- File uploads are validated for type and size
- AWS S3 URLs expire after 15 minutes
- CORS is configured for specific origins
- Input validation on all endpoints
- Rate limiting can be implemented

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in .env file

2. **AWS S3 Upload Error**
   - Verify AWS credentials
   - Check bucket permissions
   - Ensure bucket name is correct

3. **CORS Error**
   - Check FRONTEND_URL in backend .env
   - Ensure frontend is running on correct port

4. **File Upload Timeout**
   - Check file size limit (100MB)
   - Verify internet connection

### Development Tips

- Use browser developer tools to debug API calls
- Check browser console for JavaScript errors
- Use Postman to test API endpoints
- Check server logs for backend errors

## Deployment

### Backend Deployment (Heroku)
1. Create Heroku app
2. Set environment variables
3. Deploy using Git

### Frontend Deployment (Netlify/Vercel)
1. Build the application: `npm run build`
2. Deploy the build folder
3. Set environment variables

### Production Considerations
- Use HTTPS
- Set up proper CORS origins
- Use environment-specific configurations
- Implement logging and monitoring
- Set up backup strategies

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please open an issue on GitHub or contact the development team.

---
**Note**: This is an academic project designed for learning purposes. For production use, additional security measures and optimizations should be implemented. - Academic Project
