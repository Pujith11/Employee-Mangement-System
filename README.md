# Employee Management System (Full Stack)

A comprehensive full-stack web application for managing employees, categories, and administrative tasks. Built with React.js frontend and Node.js backend with MySQL database.

## 🚀 Features

### 🔐 Authentication & Authorization
- **Admin Login**: Secure admin authentication with JWT tokens
- **Employee Login**: Individual employee login with password verification
- **Role-based Access Control**: Different permissions for admin and employees
- **JWT Token Management**: Secure session management with cookies

### 👥 Employee Management
- **Add Employees**: Create new employee records with profile images
- **Edit Employees**: Update employee information and details
- **View Employees**: Browse and search through employee database
- **Employee Profiles**: Detailed employee information display
- **Image Upload**: Profile picture management with Multer

### 📂 Category Management
- **Add Categories**: Create new employee categories
- **View Categories**: Browse existing categories
- **Category Assignment**: Associate employees with specific categories

### 🎯 Admin Dashboard
- **Home Overview**: Dashboard landing page with system overview
- **Employee Management**: Complete CRUD operations for employees
- **Category Management**: Organize employees by categories
- **Profile Management**: Admin profile settings and preferences

### 🛡️ Security Features
- **Password Hashing**: Bcrypt encryption for secure password storage
- **Protected Routes**: Authentication middleware for secure access
- **CORS Configuration**: Cross-origin resource sharing setup
- **Input Validation**: Server-side validation for data integrity

## 🛠️ Technology Stack

### Frontend
- **React.js 18.2.0**: Modern UI framework
- **React Router DOM 6.16.0**: Client-side routing
- **Bootstrap 5.3.2**: Responsive CSS framework
- **Bootstrap Icons 1.11.1**: Icon library
- **Axios 1.5.1**: HTTP client for API calls
- **Vite 4.3.2**: Build tool and development server

### Backend
- **Node.js**: JavaScript runtime environment
- **Express.js 4.18.2**: Web application framework
- **MySQL 2.18.1**: Relational database
- **JWT 9.0.2**: JSON Web Token authentication
- **Bcrypt 5.1.1**: Password hashing
- **Multer 1.4.5**: File upload middleware
- **CORS 2.8.5**: Cross-origin resource sharing
- **Cookie Parser 1.4.6**: Cookie parsing middleware

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **MySQL** (v8.0 or higher)
- **npm** or **yarn** package manager

## 🚀 Installation & Setup

### 🚀 **Quick XAMPP Setup Checklist**
- [ ] Download and install XAMPP
- [ ] Start MySQL service in XAMPP Control Panel
- [ ] Access phpMyAdmin at `http://localhost/phpmyadmin`
- [ ] Create database `employeems`
- [ ] Create required tables (admin, category, employee)
- [ ] Insert sample data
- [ ] Update database credentials in `Server Side/utils/db.js`
- [ ] Test database connection

### 1. Clone the Repository
```bash
git clone <repository-url>
cd ProjectManag(FullStack)
```

### 2. Database Setup (Using XAMPP)

#### **Step 1: Install and Start XAMPP**
1. **Download XAMPP** from [https://www.apachefriends.org/download.html](https://www.apachefriends.org/download.html)
2. **Install XAMPP** (choose default options during installation)
3. **Start XAMPP Control Panel**
4. **Start MySQL Service**: Click "Start" button next to MySQL
5. **Verify Status**: MySQL status should show "Running" (green background)

#### **Step 2: Access phpMyAdmin**
1. **Open Browser** and go to: `http://localhost/phpmyadmin`
2. **Login**: 
   - Username: `root`
   - Password: ` ` (leave blank - default XAMPP setup)
3. **Verify Access**: You should see the phpMyAdmin dashboard

#### **Step 3: Create Database**
1. **Click "New"** on the left sidebar
2. **Enter Database Name**: `employeems`
3. **Click "Create"** button
4. **Verify**: Database `employeems` should appear in the left sidebar

#### **Step 4: Create Tables**
1. **Select Database**: Click on `employeems` in the left sidebar
2. **Click "SQL" tab** at the top
3. **Copy and paste** the following SQL commands:

```sql
-- Admin table
CREATE TABLE admin (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Category table
CREATE TABLE category (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Employee table
CREATE TABLE employee (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    address TEXT,
    salary DECIMAL(10,2),
    image VARCHAR(255),
    category_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES category(id) ON DELETE SET NULL
);
```

4. **Click "Go"** button to execute the SQL commands
5. **Verify Tables**: You should see 3 tables created: `admin`, `category`, `employee`

#### **Step 5: Insert Sample Data**
1. **Click "SQL" tab** again
2. **Copy and paste** the following commands:

```sql
-- Insert default admin user
INSERT INTO admin (email, password) VALUES ('admin@example.com', 'admin123');

-- Insert sample categories
INSERT INTO category (name) VALUES 
('Software Developer'),
('Designer'),
('Manager'),
('HR'),
('Marketing');
```

3. **Click "Go"** button to execute
4. **Verify Data**: Click on each table to see the inserted data

#### **Step 6: Verify Database Structure**
1. **Click on each table** in the left sidebar
2. **Check Structure tab** to verify columns are correct
3. **Check Browse tab** to see sample data
4. **Expected Result**: 
   - `admin` table: 1 row (admin@example.com)
   - `category` table: 5 rows (Software Developer, Designer, etc.)
   - `employee` table: 0 rows (empty initially)

### 3. Backend Setup
1. **Navigate to Server Directory**
   ```bash
   cd "Server Side"
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Database Connection**
   - Edit `utils/db.js` with your XAMPP MySQL credentials:
   ```javascript
   const con = mysql.createConnection({
       host: "localhost",
       user: "root",           // Default XAMPP username
       password: "",           // Default XAMPP password (blank)
       database: "employeems"
   })
   ```
   
   **Note**: XAMPP uses default credentials:
   - Username: `root`
   - Password: ` ` (blank/empty)
   - Host: `localhost`
   - Port: `3306` (default)

4. **Start Backend Server**
   ```bash
   npm start
   ```
   The server will run on `http://localhost:3000`

### 4. Frontend Setup
1. **Navigate to Frontend Directory**
   ```bash
   cd "Front-End Folder"
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```
   The frontend will run on `http://localhost:5173`

## 📱 Usage

### Admin Access
1. Navigate to `/adminlogin`
2. Use admin credentials to log in
3. Access dashboard with full administrative privileges

### Employee Access
1. Navigate to `/   `
2. Use employee credentials to log in
3. View personal profile and details

### Key Features
- **Dashboard**: Central hub for all administrative functions
- **Employee Management**: Add, edit, and view employee records
- **Category Management**: Organize employees by departments or roles
- **Profile Management**: Update admin profile settings

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the server directory:
```env
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=employeems
JWT_SECRET=your_jwt_secret_key
PORT=3000
```

### CORS Configuration
The backend is configured to allow requests from `http://localhost:5173` (frontend). Update the CORS origin in `Server Side/index.js` if needed.

## 📁 Project Structure

```
ProjectManag(FullStack)/
├── Front-End Folder/          # React.js frontend
│   ├── src/
│   │   ├── Components/        # React components
│   │   ├── App.jsx           # Main application component
│   │   └── main.jsx          # Application entry point
│   ├── package.json          # Frontend dependencies
│   └── vite.config.js        # Vite configuration
├── Server Side/               # Node.js backend
│   ├── Routes/               # API route handlers
│   ├── utils/                # Database utilities
│   ├── Public/               # Static files and uploads
│   ├── index.js              # Server entry point
│   └── package.json          # Backend dependencies
└── README.md                 # This file
```

## 🚀 Available Scripts

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Backend
- `npm start` - Start development server with nodemon

## 🔒 Security Considerations

- Passwords are hashed using bcrypt
- JWT tokens are used for authentication
- Protected routes require valid authentication
- File uploads are restricted to image files
- CORS is configured for security

## 🐛 Troubleshooting

### Common Issues

#### **XAMPP-Specific Issues**
1. **MySQL Won't Start**
   - Check if port 3306 is already in use
   - Stop other MySQL services: `net stop mysql` (in admin command prompt)
   - Check XAMPP error logs in `xampp/mysql/data/`
   - Restart XAMPP Control Panel as Administrator

2. **phpMyAdmin Access Denied**
   - Verify MySQL service is running in XAMPP
   - Check if Apache service is also running
   - Try accessing `http://localhost/phpmyadmin` instead of `127.0.0.1/phpmyadmin`
   - Clear browser cache and cookies

3. **Database Connection Error**
   - Verify MySQL is running in XAMPP Control Panel
   - Check database credentials in `utils/db.js` (use `root` and blank password)
   - Ensure database `employeems` exists in phpMyAdmin
   - Check if MySQL is running on port 3306

4. **Port Already in Use**
   - Change port in `Server Side/index.js`
   - Update CORS origin in frontend if needed
   - Check XAMPP Control Panel for port conflicts

5. **Image Upload Issues**
   - Ensure `Public/Images` directory exists
   - Check file permissions
   - Verify file size limits
   - Ensure XAMPP has write permissions to the project directory


npm install nodemailer

App password
https://support.google.com/accounts/answer/185833?hl=en

1. Initiate the Apache, Mysql in the Xampp
2. go to http://localhost/phpmyadmin/ for the db
You
8:03 PM
2 terminals in vs coe
1. cd Server side > npm start
2. cd front-End > npm run dev
ui:  http://localhost:5173/