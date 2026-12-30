# BugTrack — Bug Tracking and Test Management System

**Project type:** Full-stack MERN web application  
**Difficulty:** Beginner to Intermediate  
**Domain:** Software Testing and Quality Assurance  
**Architecture:** Three-tier architecture  
**Estimated development time:** 4–6 weeks

---

# 1. Project overview

BugTrack is a web-based application that allows software testing teams to report, track, manage and resolve software defects throughout the software development life cycle.

It provides a centralized platform where testers can report bugs, developers can update their progress, and administrators can monitor project quality.

## Problem statement

Managing software defects using spreadsheets or informal communication can lead to:

- Duplicate bug reports.
- Missing defect information.
- Difficulty tracking bug resolution.
- Unclear responsibilities.
- Lack of visibility into testing progress.

BugTrack aims to solve these problems through a centralized defect management system.

# 2. Technology stack

| Layer | Technology |
|---|---|
| Frontend | React.js with Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| API communication | Axios |
| Backend | Node.js |
| Backend framework | Express.js |
| Database | MongoDB |
| Database interaction | Mongoose |
| Authentication | JWT |
| Password hashing | bcrypt |
| Data visualization | Recharts |
| API testing | Postman |
| Version control | Git and GitHub |
| Frontend deployment | Vercel |
| Backend deployment | Render |
| Cloud database | MongoDB Atlas |

# 3. User roles and permissions

The application will support three user roles.

| Functionality | Admin | Tester | Developer |
|---|:---:|:---:|:---:|
| Login | ✅ | ✅ | ✅ |
| View dashboard | ✅ | ✅ | ✅ |
| Create projects | ✅ | ❌ | ❌ |
| Manage users | ✅ | ❌ | ❌ |
| Report bugs | ✅ | ✅ | ✅ |
| View bugs | ✅ | ✅ | ✅ |
| Edit bug details | ✅ | Own | Own |
| Delete bugs | ✅ | ❌ | ❌ |
| Assign bugs | ✅ | ✅ | ❌ |
| Mark bugs as fixed | ✅ | ❌ | Assigned |
| Retest bugs | ✅ | ✅ | ❌ |
| Close or reopen bugs | ✅ | ✅ | ❌ |
| Manage test cases | ✅ | ✅ | ❌ |
| Add comments | ✅ | ✅ | ✅ |

Users should only access projects they belong to, except administrators who have access to all projects.

# 4. Functional requirements

## Module 1 — Authentication and authorization

- User registration.
- User login.
- User logout.
- Password hashing.
- JWT-based authentication.
- Protected application routes.
- Role-based access control.
- Default registration role of Tester.
- Admin-controlled role assignment.

### Registration fields

| Field | Validation |
|---|---|
| Full name | Required, 3–50 characters |
| Email | Required, valid and unique |
| Password | Minimum 8 characters |
| Confirm password | Must match password |

## Module 2 — Dashboard

The dashboard should provide an overview of testing activities.

### Dashboard statistics

- Total projects.
- Total reported bugs.
- Open bugs.
- Bugs in progress.
- Fixed bugs.
- Closed bugs.
- Critical bugs.
- Total test cases.
- Test case pass percentage.

### Charts

- Bugs by severity — Pie chart.
- Bugs by status — Bar chart.
- Bugs reported over time — Line chart.

### Additional components

- Recently reported bugs.
- Bugs assigned to the logged-in user.
- Recent project activity.

## Module 3 — Project management

Administrators should be able to:

- Create projects.
- View projects.
- Edit project details.
- Archive projects.
- Add and remove project members.
- View project-specific bugs and test cases.

### Project fields

| Field | Example |
|---|---|
| Project ID | PRJ-001 |
| Project name | E-commerce Website |
| Description | Online shopping application |
| Start date | 01 Jan 2027 |
| End date | 28 Feb 2027 |
| Status | Active |
| Members | Tester, Developer |
| Created by | Admin |

## Module 4 — Bug management

This is the **core module of the application**.

Users should be able to:

- Report a new bug.
- View all accessible bugs.
- View individual bug details.
- Edit bug reports according to permissions.
- Assign bugs to developers.
- Update bug status.
- Add comments.
- Track bug history.
- Delete bugs according to permissions.

### Bug reporting form

| Field | Input type | Required |
|---|---|:---:|
| Bug ID | Auto-generated | Yes |
| Project | Dropdown | Yes |
| Bug title | Text | Yes |
| Description | Text area | Yes |
| Module name | Text | Yes |
| Steps to reproduce | Text area | Yes |
| Expected result | Text area | Yes |
| Actual result | Text area | Yes |
| Severity | Dropdown | Yes |
| Priority | Dropdown | Yes |
| Status | Dropdown | Yes |
| Environment | Text | Yes |
| Assigned developer | Dropdown | No |
| Screenshot | File upload | No |
| Reported by | Auto-filled | Yes |
| Created date | Auto-generated | Yes |
| Updated date | Auto-generated | Yes |

### Severity levels

- Critical
- High
- Medium
- Low

### Priority levels

- P1 — Urgent
- P2 — High
- P3 — Medium
- P4 — Low

## Module 5 — Defect life cycle

The application should follow a defined defect workflow.

```mermaid
flowchart TD
    A[New] --> B[Open]
    B --> C[Assigned]
    C --> D[In Progress]
    D --> E[Fixed]
    E --> F[Retesting]
    F --> G{Test passed?}
    G -->|Yes| H[Closed]
    G -->|No| I[Reopened]
    I --> C
    B --> J[Rejected]
    B --> K[Duplicate]
```

### Status definitions

| Status | Meaning |
|---|---|
| New | Bug has been reported |
| Open | Bug has been reviewed and accepted |
| Assigned | Developer has been assigned |
| In Progress | Developer is working on the bug |
| Fixed | Developer has implemented a fix |
| Retesting | Tester is verifying the fix |
| Closed | Tester has confirmed the fix |
| Reopened | Bug still exists after fixing |
| Rejected | Report is considered invalid |
| Duplicate | Bug has already been reported |

The backend must prevent unauthorized or invalid status changes.

## Module 6 — Search, filtering and sorting

Users should be able to search bugs by:

- Bug ID.
- Bug title.
- Module name.

Filter bugs by:

- Project.
- Severity.
- Priority.
- Status.
- Assigned developer.
- Reported user.
- Date range.

Sort bugs by:

- Newest first.
- Oldest first.
- Severity.
- Priority.

Include pagination to display a manageable number of records per page.

## Module 7 — Test case management

Testers should be able to create, update, execute and manage test cases.

| Field | Example |
|---|---|
| Test case ID | TC-001 |
| Project | E-commerce Website |
| Module | Login |
| Test scenario | Verify login functionality |
| Preconditions | Registered user exists |
| Test steps | Enter credentials and click Login |
| Test data | Valid test credentials |
| Expected result | User reaches dashboard |
| Actual result | User reaches dashboard |
| Execution status | Pass |
| Executed by | Tester |
| Execution date | 10 Jan 2027 |
| Linked bug | BUG-001, if applicable |

### Test execution statuses

- Not Executed
- Pass
- Fail
- Blocked
- Skipped

A failed test case should allow the tester to create or link a bug. Previous execution results should be preserved.

## Module 8 — Comments and activity history

Users should be able to communicate within individual bug reports.

The application should record activities such as:

- Bug creation.
- Developer assignment.
- Status changes.
- Priority changes.
- Comments.
- Bug reopening.
- Bug closure.

Each activity should contain the user, action and timestamp.

# 5. System architecture

The project will follow a **three-tier architecture** with separate frontend and backend applications.

```mermaid
flowchart TD
    U[Admin / Tester / Developer]

    subgraph A[Presentation Layer]
        R[React.js]
        UI[Pages and Components]
        AX[Axios]
        R --> UI --> AX
    end

    subgraph B[Application Layer]
        EX[Node.js and Express.js]
        MW[Authentication and Validation]
        RT[API Routes]
        CT[Controllers]
        SV[Business Logic]
        EX --> MW --> RT --> CT --> SV
    end

    subgraph C[Data Layer]
        MG[Mongoose]
        DB[(MongoDB Atlas)]
        MG --> DB
    end

    U --> R
    AX <-->|REST API and JSON| EX
    SV <--> MG
```

| Layer | Responsibility |
|---|---|
| Presentation layer | Displays pages, forms, tables and dashboards |
| Application layer | Handles requests, authentication, validation and business rules |
| Data layer | Stores and retrieves application data |

# 6. Database architecture

The application will use seven main MongoDB collections.

```mermaid
erDiagram
    USERS }o--o{ PROJECTS : belongs_to
    USERS ||--o{ BUGS : reports
    PROJECTS ||--o{ BUGS : contains
    PROJECTS ||--o{ TESTCASES : contains
    BUGS ||--o{ COMMENTS : receives
    USERS ||--o{ COMMENTS : writes
    BUGS ||--o{ ACTIVITIES : records
    TESTCASES ||--o{ EXECUTIONS : has
    USERS ||--o{ EXECUTIONS : performs
    BUGS }o--o{ EXECUTIONS : linked_to
```

## Collection 1 — Users

```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  passwordHash: String,
  role: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

## Collection 2 — Projects

```javascript
{
  _id: ObjectId,
  projectId: String,
  name: String,
  description: String,
  members: [ObjectId],
  status: String,
  startDate: Date,
  endDate: Date,
  createdBy: ObjectId,
  createdAt: Date,
  updatedAt: Date
}
```

## Collection 3 — Bugs

```javascript
{
  _id: ObjectId,
  bugId: String,
  project: ObjectId,
  title: String,
  description: String,
  module: String,
  stepsToReproduce: String,
  expectedResult: String,
  actualResult: String,
  severity: String,
  priority: String,
  status: String,
  environment: String,
  reportedBy: ObjectId,
  assignedTo: ObjectId,
  screenshotUrl: String,
  createdAt: Date,
  updatedAt: Date
}
```

## Collection 4 — TestCases

```javascript
{
  _id: ObjectId,
  testCaseId: String,
  project: ObjectId,
  module: String,
  scenario: String,
  preconditions: String,
  steps: [String],
  testData: String,
  expectedResult: String,
  createdBy: ObjectId,
  createdAt: Date,
  updatedAt: Date
}
```

## Collection 5 — Executions

```javascript
{
  _id: ObjectId,
  testCase: ObjectId,
  actualResult: String,
  status: String,
  executedBy: ObjectId,
  linkedBugs: [ObjectId],
  executedAt: Date
}
```

## Collection 6 — Comments

```javascript
{
  _id: ObjectId,
  bug: ObjectId,
  user: ObjectId,
  message: String,
  createdAt: Date
}
```

## Collection 7 — Activities

```javascript
{
  _id: ObjectId,
  bug: ObjectId,
  user: ObjectId,
  action: String,
  oldValue: String,
  newValue: String,
  createdAt: Date
}
```

These are proposed database structures. `ObjectId` represents a reference to a MongoDB document.

# 7. REST API architecture

Base URL for local development:

```text
http://localhost:5000/api
```

## Authentication APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register user |
| POST | `/auth/login` | Login |
| POST | `/auth/logout` | Logout |
| GET | `/auth/me` | Get current user |

## User APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/users` | View users |
| PATCH | `/users/:id/role` | Update user role |
| PATCH | `/users/:id/status` | Activate or deactivate user |

## Project APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/projects` | Create project |
| GET | `/projects` | Get accessible projects |
| GET | `/projects/:id` | Get project details |
| PATCH | `/projects/:id` | Update or archive project |
| POST | `/projects/:id/members` | Add member |
| DELETE | `/projects/:id/members/:userId` | Remove member |

## Bug APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/bugs` | Report bug |
| GET | `/bugs` | Get bugs |
| GET | `/bugs/:id` | Get bug details |
| PATCH | `/bugs/:id` | Update bug |
| DELETE | `/bugs/:id` | Delete bug |
| PATCH | `/bugs/:id/status` | Change status |
| PATCH | `/bugs/:id/assign` | Assign developer |
| POST | `/bugs/:id/comments` | Add comment |
| GET | `/bugs/:id/comments` | Get comments |
| GET | `/bugs/:id/history` | Get activity history |

## Test case APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/testcases` | Create test case |
| GET | `/testcases` | View test cases |
| GET | `/testcases/:id` | Get test case details |
| PATCH | `/testcases/:id` | Edit test case |
| DELETE | `/testcases/:id` | Delete test case |
| POST | `/testcases/:id/executions` | Record test result |
| GET | `/testcases/:id/executions` | View execution history |

## Dashboard API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/dashboard/stats` | Dashboard statistics |

# 8. Project folder structure

Use a single GitHub repository containing separate frontend and backend folders.

```text
bugtrack/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── BugTable.jsx
│   │   │   ├── BugForm.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Projects.jsx
│   │   │   ├── Bugs.jsx
│   │   │   ├── BugDetails.jsx
│   │   │   ├── CreateBug.jsx
│   │   │   ├── TestCases.jsx
│   │   │   ├── Users.jsx
│   │   │   └── Profile.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── bugService.js
│   │   │   └── projectService.js
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── bugController.js
│   │   ├── projectController.js
│   │   ├── testCaseController.js
│   │   └── dashboardController.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   ├── Bug.js
│   │   ├── TestCase.js
│   │   ├── Execution.js
│   │   ├── Comment.js
│   │   └── Activity.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── bugRoutes.js
│   │   ├── projectRoutes.js
│   │   └── testCaseRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── roleMiddleware.js
│   │   └── errorMiddleware.js
│   ├── services/
│   ├── utils/
│   ├── tests/
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── documentation/
│   ├── Requirements.md
│   ├── API-Documentation.md
│   ├── Test-Cases.xlsx
│   ├── Bug-Reports.xlsx
│   ├── Test-Summary-Report.md
│   └── Postman-Collection.json
│
├── .gitignore
└── README.md
```

# 9. Frontend page architecture

```mermaid
flowchart TD
    A[Application] --> B[Login]
    A --> C[Register]
    B --> D[Dashboard]

    D --> E[Projects]
    D --> F[Bug Management]
    D --> G[Test Cases]
    D --> H[User Management]
    D --> I[Profile]

    E --> J[Project Details]
    F --> K[Report Bug]
    F --> L[Bug List]
    L --> M[Bug Details]
    M --> N[Edit Bug]
    M --> O[Comments and History]

    G --> P[Create Test Case]
    G --> Q[Execute Test Case]
    Q --> R[Execution History]
```

### Frontend routes

| Page | URL |
|---|---|
| Login | `/login` |
| Register | `/register` |
| Dashboard | `/dashboard` |
| Projects | `/projects` |
| Project details | `/projects/:id` |
| All bugs | `/bugs` |
| Report bug | `/bugs/new` |
| Bug details | `/bugs/:id` |
| Edit bug | `/bugs/:id/edit` |
| Test cases | `/testcases` |
| Create test case | `/testcases/new` |
| User management | `/users` |
| Profile | `/profile` |

# 10. Non-functional requirements

| Category | Requirement |
|---|---|
| Performance | Target page loading within 3 seconds under normal demo conditions |
| Security | Hash passwords and enforce server-side authorization |
| Usability | Simple navigation and understandable error messages |
| Responsiveness | Support desktop, tablet and mobile screens |
| Reliability | Preserve stored data after refresh and server restart |
| Validation | Validate input on frontend and backend |
| Maintainability | Modular and reusable code |
| Compatibility | Support modern Chrome, Edge and Firefox |
| Error handling | Handle invalid requests and server failures gracefully |
| Data integrity | Generate unique bug and test case IDs |
| Privacy | Keep credentials and secrets out of GitHub |

# 11. Deployment architecture

```mermaid
flowchart TD
    A[User Browser] -->|HTTPS| B[React Frontend on Vercel]
    B <-->|REST API over HTTPS| C[Express Backend on Render]
    C <-->|Database connection| D[(MongoDB Atlas)]
    C <-->|Screenshot uploads| E[Cloudinary]
    F[GitHub Repository] --> B
    F --> C
```

Cloudinary is optional and can be added when implementing screenshot uploads.

# 12. Development phases

Considering your current MERN knowledge, build the application in the following order.

| Phase | Features | Priority |
|---|---|---|
| 1 | Static dashboard and bug report form | Essential |
| 2 | React components and local CRUD operations | Essential |
| 3 | Node.js and Express REST APIs | Essential |
| 4 | MongoDB integration | Essential |
| 5 | Search, filters and dashboard statistics | Essential |
| 6 | Authentication and authorization | Essential before public deployment |
| 7 | Project and user management | High |
| 8 | Defect workflow and activity history | High |
| 9 | Test case management | High |
| 10 | Charts and screenshot uploads | Optional |
| 11 | Manual testing and API testing | Essential |
| 12 | Deployment and documentation | Essential |

# 13. Final project deliverables

By the time you complete this project, your GitHub repository should contain:

- [ ] Complete frontend source code.
- [ ] Complete backend source code.
- [ ] MongoDB database models.
- [ ] Authentication and authorization.
- [ ] Working bug management system.
- [ ] Test case management system.
- [ ] API documentation.
- [ ] Postman collection.
- [ ] Manual test cases.
- [ ] Actual defect reports.
- [ ] Test execution summary.
- [ ] Application screenshots.
- [ ] Live deployment link.
- [ ] Professional README file.

**My recommendation:** Treat phases 1–5 as your first working milestone. Build a single-user bug tracker locally before introducing authentication, multiple users and test case management.

The complete architecture above is your target project specification. You do not need to implement every module at once.