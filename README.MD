# Credit Scoring Application

Credit scoring application built with Next.js 16, TypeScript, PostgreSQL, and Sequelize.

## Tech Stack

- **Frontend**: Next.js 16.1.1, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Sequelize ORM
- **Notifications**: React Hot Toast
- **Authentication**: Cookie-based auth with JWT

## Environment Variables

Create a `.env.local` file in the root directory:

```env
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=your_database_name
DB_HOST=localhost
DB_PORT=5432
DB_DIALECT=postgres

JWT_SECRET=your_jwt_secret_key_here
```

## Database Models

### 1. Admin

- `id`: INTEGER (PK, Auto Increment)
- `username`: STRING (Unique)
- `password`: STRING (Hashed)
- `createdAt`, `updatedAt`: DATE

### 2. Applications

- `id`: INTEGER (PK, Auto Increment)
- `user_id`: INTEGER (FK → Admin)
- `application_no`: STRING (Unique, Format: APP-YYYYMMDD-HHMMSS)
- `name`, `birth_place`: STRING
- `birth_date`: DATE
- `gender`: ENUM ('LAKI_LAKI', 'PEREMPUAN')
- `address`: TEXT
- `post_code`: STRING
- `total_score`: DOUBLE (Nullable, Calculated)
- `risk_status`: ENUM ('LOW', 'MEDIUM', 'HIGH')
- `createdAt`, `updatedAt`: DATE

### 3. Groups

- `id`: INTEGER (PK)
- `name`: STRING
- `weight`: DOUBLE
- `createdAt`, `updatedAt`: DATE

### 4. GroupItems

- `id`: INTEGER (PK)
- `group_id`: INTEGER (FK → Groups)
- `name`: STRING
- `weight`: DOUBLE
- `createdAt`, `updatedAt`: DATE

### 5. Options

- `id`: INTEGER (PK)
- `group_item_id`: INTEGER (FK → GroupItems)
- `label`: STRING
- `weight`: DOUBLE
- `createdAt`, `updatedAt`: DATE

### 6. ApplicationOptions

- `id`: INTEGER (PK)
- `application_id`: INTEGER (FK → Applications)
- `option_id`: INTEGER (FK → Options)
- `createdAt`, `updatedAt`: DATE

## API Endpoints

### Authentication

#### Register Admin

```
POST /api/auth/register
Content-Type: application/json

Body:
{
  "username": "admin",
  "password": "password123"
}

Response: 201
{
  "success": true,
  "message": "Admin registered successfully",
  "data": { "id": 1, "username": "admin" }
}
```

#### Login

```
POST /api/auth/login
Content-Type: application/json

Body:
{
  "username": "admin",
  "password": "password123"
}

Response: 200
{
  "success": true,
  "message": "Login successful",
  "data": {
    "access_token": "jwt_token",
    "admin": { "id": 1, "username": "admin" }
  }
}
```

### Applications (Protected - Requires Cookies)

#### Create Application

```
POST /api/applications
Cookie: user_id=1; username=admin

Body:
{
  "name": "John Doe",
  "birth_place": "Jakarta",
  "birth_date": "1990-01-01",
  "gender": "LAKI_LAKI",
  "address": "Jl. Example No. 123",
  "post_code": "12345",
  "option_ids": [1, 5, 9, 13, 17, 21]
}

Response: 201
{
  "success": true,
  "message": "Application created successfully",
  "data": {
    "id": 1,
    "application_no": "APP-20260109-143022",
    "total_score": 75.5,
    "risk_status": "LOW",
    ...
  }
}
```

#### Get All Applications

```
GET /api/applications?page=1&limit=100
Cookie: user_id=1; username=admin

Response: 200
{
  "success": true,
  "data": [...],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 100,
    "totalPages": 1
  }
}
```

#### Get Application by ID

```
GET /api/applications/{id}
Cookie: user_id=1; username=admin

Response: 200
{
  "success": true,
  "data": {
    "id": 1,
    "application_no": "APP-20260109-143022",
    "name": "John Doe",
    "total_score": 75.5,
    "risk_status": "LOW",
    "applicationOptions": [...]
  }
}
```

#### Update Application

```
PUT /api/applications/{id}
Cookie: user_id=1; username=admin

Body:
{
  "name": "John Doe Updated",
  "birth_place": "Jakarta",
  "birth_date": "1990-01-01",
  "gender": "LAKI_LAKI",
  "address": "Jl. Example No. 456",
  "post_code": "54321",
  "option_ids": [2, 6, 10, 14, 18, 22]
}

Response: 200
{
  "success": true,
  "message": "Application updated successfully",
  "data": {...}
}
```

#### Delete Application

```
DELETE /api/applications/{id}
Cookie: user_id=1; username=admin

Response: 200
{
  "success": true,
  "message": "Application deleted successfully"
}
```

### Options (Public)

#### Get All Options

```
GET /api/options

Response: 200
{
  "success": true,
  "data": {
    "groups": [
      {
        "id": 1,
        "name": "INFORMASI 1",
        "weight": 5,
        "groupItems": [
          {
            "id": 1,
            "name": "Item 1",
            "weight": 20,
            "options": [
              { "id": 1, "label": "Option A", "weight": 100 }
            ]
          }
        ]
      }
    ],
    "summary": {
      "totalGroups": 6,
      "totalGroupItems": 24,
      "totalOptions": 85
    }
  }
}
```

## Risk Calculation

**Formula:**

1. Item Score = (Option Weight × Group Item Weight) / 100
2. Group Score = Item Score × (Group Weight / 100)
3. Total Score = Sum of all Group Scores

**Risk Status:**

- **HIGH**: Score < 55
- **MEDIUM**: Score 55-70
- **LOW**: Score > 70

## Installation

```bash
# Clone repository
git clone <repository-url>
cd indonesia1

# Install dependencies
npm install

# Setup database
createdb your_database_name
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all

# Create .env.local with your variables

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
indonesia1/
├── app/
│   ├── (auth)/              # Login, Register
│   ├── (home)/              # Home, Applications
│   ├── api/                 # API Routes
│   │   ├── auth/            # Authentication
│   │   ├── applications/    # CRUD Applications
│   │   └── options/         # Get Options
│   └── layout.tsx           # Root Layout
├── server/
│   ├── config/              # Database Config
│   ├── errorHandler/        # Custom Errors
│   ├── helpers/             # Bcrypt, JWT
│   ├── migrations/          # DB Migrations
│   ├── models/              # Sequelize Models
│   ├── services/            # Business Logic
│   └── types/               # TypeScript Types
├── proxy.ts                 # Auth Middleware
└── .env.local               # Environment Variables
```

## Features

- ✅ User Authentication (JWT + Cookies)
- ✅ Multi-step Application Form
- ✅ Automatic Credit Score Calculation
- ✅ Risk Status Classification
- ✅ CRUD Operations
- ✅ Toast Notifications
- ✅ Custom Error Handling
- ✅ Responsive Design
- ✅ TypeScript Support

## Error Handling

- `BadRequest (400)` - Invalid input
- `UnauthorizedError (401)` - Not authenticated
- `ForbiddenError (403)` - Access denied
- `NotFoundError (404)` - Not found
- `CustomError (500)` - Internal error
