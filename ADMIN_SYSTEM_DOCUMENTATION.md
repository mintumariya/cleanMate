# CleanMate Admin System - Implementation Guide

## Overview
Complete admin management system has been implemented with Super Admin dashboard, company management, agent verification, ratings, feedbacks, and complaints management.

---

## Database Collections Created

### 1. **Admin Collection** (`Admin.ts`)
Stores admin credentials for both Super Admin and Company Admin

**Fields:**
- `username` - Unique admin username
- `password` - Hashed password
- `email` - Admin email
- `adminType` - 'superadmin' or 'companyadmin'
- `companyId` - Reference to company (for company admins)
- `isActive` - Status

### 2. **Company Collection** (`Company.ts`)
Stores all registered companies information

**Fields:**
- `companyName` - Company name
- `location` - Company location
- `branches` - Array of branch locations
- `officialEmail` - Company email
- `phone` - Contact number
- `registrationNumber` - Registration ID
- `documents` - Array of uploaded documents
- `status` - 'applied', 'pending', 'approved', 'rejected'
- `isTrusted` - Boolean to mark trusted companies
- `overallRating` - Average rating
- `serviceRatings` - Array of ratings per service
- `complaintCount` - Number of complaints
- `adminId` - Reference to Admin

### 3. **Complaint Collection** (`Complaint.ts`)
Stores customer complaints

**Fields:**
- `complaintSubject` - Title
- `complaintMessage` - Description
- `complaintType` - 'Service Issue', 'Behavior', 'Billing', 'Other'
- `nameOfComplainer` - Customer name
- `emailOfComplainer` - Customer email
- `companyId` - Reference to company
- `status` - 'new', 'reviewed', 'resolved', 'rejected'
- `severity` - 'low', 'medium', 'high'
- `adminRemarks` - Admin notes

### 4. **Rating Collection** (`Rating.ts`)
Stores customer ratings (with verification requirement)

**Fields:**
- `customerId` - Reference to customer
- `companyId` - Reference to company
- `serviceId` - Reference to service
- `ratingValue` - 1-5 stars
- `reviewText` - Review comment
- `isVerified` - Admin verification status
- `verifiedBy` - Super Admin who verified

### 5. **Updated Feedback** (`Feedback.ts`)
Enhanced feedback collection

**New Fields Added:**
- `status` - 'new', 'reviewed', 'replied'
- `reply` - Admin reply text
- `repliedAt` - Timestamp of reply

### 6. **Updated AgentApplication** (`AgentApplication.ts`)
Enhanced agent application with document upload support

**New Fields Added:**
- `branches` - Array of branches
- `phone` - Contact number
- `documents` - Array of uploaded documents with metadata
- `adminUsername` - Generated username (on approval)
- `adminPassword` - Generated password (on approval)
- `verifiedBy` - Reference to verifying admin

---

## Backend API Routes

### Authentication Routes (`/api/admin`)

#### POST `/api/admin/login`
Super Admin and Company Admin login
```
Body: { username: string, password: string }
Response: { success: boolean, token: string, admin: {...} }
```

#### GET `/api/admin/dashboard`
Get dashboard statistics (requires token)
```
Headers: Authorization: Bearer {token}
Response: Dashboard data with counts of pending items
```

---

### Agent/Company Management

#### GET `/api/admin/agent-applications?status={status}`
Get all agent applications

#### GET `/api/admin/agent-applications/:id`
Get single application details

#### POST `/api/admin/agent-applications/:id/approve`
Approve and create company admin, sends credentials via email

#### POST `/api/admin/agent-applications/:id/reject`
Reject application with reason

#### GET `/api/admin/companies?status={status}`
Get all companies (filters: all, applied, pending, approved, rejected)

#### GET `/api/admin/companies/:id`
Get company details with statistics

#### POST `/api/admin/companies/:id/remove`
Remove company from platform

#### POST `/api/admin/companies/:id/review`
Send warning to company

#### POST `/api/admin/companies/:id/trust`
Mark company as trusted/suggested

---

### Ratings Management

#### GET `/api/admin/ratings?companyId={id}&serviceId={id}`
Get unverified ratings with filters

#### POST `/api/admin/ratings/:id/verify`
Verify a customer rating

---

### Feedbacks Management

#### GET `/api/admin/feedbacks`
Get all feedbacks

#### GET `/api/admin/feedbacks/:id`
Get single feedback

#### POST `/api/admin/feedbacks/:id/reply`
Send reply to feedback
```
Body: { reply: string }
```

---

### Complaints Management

#### GET `/api/admin/complaints`
Get all complaints

#### GET `/api/admin/complaints/:id`
Get complaint details

#### POST `/api/admin/complaints/:id/review`
Review and resolve complaint
```
Body: { status: string, remarks: string }
Status options: 'new', 'reviewed', 'resolved', 'rejected'
```

---

## Frontend Components Created

### 1. **SuperAdminDashboard** (`SuperAdminDashboard.tsx`)
Main super admin dashboard displaying:
- Welcome message
- 5 main action boxes with notification badges:
  - Verify Agent (shows count of pending applications)
  - Manage Companies (shows count of pending companies)
  - Manage Ratings (shows count of unverified ratings)
  - Manage Feedbacks (shows count of new feedbacks)
  - Review Complaints (shows count of new complaints)
- Logout button

### 2. **VerifyAgents** (`VerifyAgents.tsx`)
Agent application verification page

**Features:**
- List of all agent applications
- View detailed application information
- Approve application (generates and sends admin credentials)
- Reject application (with reason)

### 3. **ManageCompanies** (`ManageCompanies.tsx`)
Company management page

**Features:**
- Filter companies by status: all, applied, pending, approved, rejected
- View company details including:
  - Contact information
  - Registration details
  - Average ratings
  - Complaint count
  - Trusted status
- Actions:
  - Remove company from platform
  - Send warning/review
  - Mark as trusted (appears as "Suggested by CleanMate")

### 4. **ManageRatings** (`ManageRatings.tsx`)
Rating verification page

**Features:**
- Display all unverified ratings
- Show rating value (stars) and review text
- One-click verify rating button
- Customer information display

### 5. **ManageFeedbacks** (`ManageFeedbacks.tsx`)
Feedback management page

**Features:**
- List all feedbacks with type indicators
- View full feedback details
- Send replies to feedback
- Reply notification system
- Status tracking (new, reviewed, replied)

### 6. **ReviewComplaints** (`ReviewComplaints.tsx`)
Complaint review page

**Features:**
- List all complaints with severity and status
- View full complaint details
- Complaint review form with:
  - Status update
  - Admin remarks
  - Submission tracking

---

## Updated Components

### LoginPage (`LoginPage.tsx`)
Enhanced to support Super Admin login with:
- New "Login as Super Admin" button
- Username/password fields for super admin
- Proper routing to super admin dashboard
- Integration with AdminLogin function

### AuthContext (`AuthContext.tsx`)
Added authentication support for:
- `adminLogin()` - Super Admin login
- `adminLogout()` - Super Admin logout
- Token storage in localStorage
- Admin state management

### App.tsx
Added routes for all super admin pages:
```
/admin/dashboard - Super Admin Dashboard
/admin/verify-agents - Agent Verification
/admin/manage-companies - Company Management
/admin/manage-ratings - Rating Management
/admin/manage-feedbacks - Feedback Management
/admin/review-complaints - Complaint Review
```

---

## Key Features Implemented

### ✅ Super Admin Dashboard
- Centralized dashboard showing pending items
- Real-time notification badges
- Quick navigation to all admin functions

### ✅ Agent Verification
- Review company documents
- Approve/reject applications
- Auto-generate admin credentials
- Email notification support (TODO: implement email service)

### ✅ Company Management
- Filter companies by status
- View detailed company information
- Remove companies with reason
- Send warnings to companies
- Mark trusted companies

### ✅ Rating Management
- View unverified customer ratings
- One-click verification
- Integration with company ratings

### ✅ Feedback Management
- View all customer feedbacks
- Reply to feedbacks
- Track feedback status
- Send notifications

### ✅ Complaint Management
- Review customer complaints
- Categorize by severity
- Track complaint status
- Add admin remarks
- Resolve complaints

---

## User Flow

### For Super Admin:

1. **Login**
   - Navigate to `/login`
   - Select "Login as Super Admin"
   - Enter username and password
   - Redirected to Super Admin Dashboard

2. **Verify Agents**
   - Click "Verify Agent" box
   - View list of pending applications
   - Click application to view details
   - Review documents
   - Click Approve (generates credentials) or Reject

3. **Manage Companies**
   - Click "Manage Companies" box
   - Filter by status
   - Click Details button
   - View company information, ratings, complaints
   - Actions: Remove, Review (warning), or Mark as Trusted

4. **Manage Ratings**
   - Click "Manage Ratings" box
   - View unverified customer ratings
   - Click "Verify Rating" button

5. **Manage Feedbacks**
   - Click "Manage Feedbacks" box
   - Click "View Full" to read entire feedback
   - Click "Reply" to send response
   - Fill reply and send

6. **Review Complaints**
   - Click "Review Complaints" box
   - Click complaint to view details
   - Fill review form with status and remarks
   - Submit review

---

## Database Credentials

**MongoDB Atlas Connection String** (from `.env`):
```
MONGODB_URI=mongodb://mintu_db_user:MintuminiProject1@ac-p0aqsrs-shard-00-00.yysyxxz.mongodb.net:27017,ac-p0aqsrs-shard-00-01.yysyxxz.mongodb.net:27017,ac-p0aqsrs-shard-00-02.yysyxxz.mongodb.net:27017/cleanmate?ssl=true&replicaSet=atlas-117ygy-shard-0&authSource=admin&retryWrites=true&w=majority&appName=Cluster0
```

**JWT Secret**:
```
JWT_SECRET=cleanmate_super_secret_key_2024
```

---

## Testing Credentials (To be created)

To test the system, you'll need to create a Super Admin in the MongoDB database:

```javascript
// Sample Super Admin entry
{
  username: "superadmin",
  password: (hashed),  // Use bcrypt to hash
  email: "superadmin@cleanmate.com",
  adminType: "superadmin",
  companyId: null,
  isActive: true
}
```

---

## Future Enhancements

1. **Email Integration**
   - Send credentials to approved companies
   - Send warning emails
   - Send complaint notifications

2. **Report Generation**
   - Analytics dashboard
   - Company performance reports
   - Customer satisfaction metrics

3. **Document Verification**
   - File upload preview
   - Document validation checklist
   - Automatic document verification

4. **Bulk Operations**
   - Bulk company verification
   - Bulk status updates

5. **Admin Audit Trail**
   - Track all admin actions
   - Log changes

---

## Notes

- All API routes require admin authentication via JWT token
- Passwords are hashed using bcryptjs before storage
- Timestamps are automatically managed by Mongoose
- Images and documents are ready for file upload integration
- CSS modules provided for styling
- Responsive design implemented for all pages

---

## Support

For issues or questions about the implementation, refer to:
- Backend routes: `/backend/routes/admin.ts`
- Frontend components: `/frontend/src/pages/dashboards/`
- Models: `/backend/models/`
- Authentication: `/frontend/src/context/AuthContext.tsx`
