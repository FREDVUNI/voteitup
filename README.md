# VoteItUp

VoteItUp is a SaaS application designed to help schools run campaigns and voting processes seamlessly. The platform caters to schools of all levels, including primary, secondary, and higher institutions such as universities and tertiary colleges. It also includes a blog feature for campaign coverage and insights.

---

## Project Structure

This project is divided into three main components:

1. **Landing Page**
   - A modern and responsive marketing website to attract schools and provide information about the platform.

2. **Backend**
   - Built with **NestJS** for scalable API development.
   - Uses **Prisma** as an ORM for database management with **PostgreSQL** as the database.

3. **Frontend/Dashboard**
   - Built with **Next.js** for a modern, interactive admin panel.
   - Integrates with the backend for user management, campaign creation, and voting functionality.

---

## Technologies Used

### Frontend

- **Next.js**: Framework for building the landing page and admin dashboard.
- **Tailwind CSS**: For responsive and modern styling.
- **React Query**: For efficient data fetching and caching.

### Backend Features

- **NestJS**: Framework for building the API.
- **Prisma**: ORM for managing the database.
- **PostgreSQL**: Database for storing all application data.

### Additional Tools

- **Nx (Optional)**: For monorepo management.
- **Docker  (Optional)**: For containerized development and deployment.
- **GitHub Actions**: For CI/CD workflows.

---

## Installation and Setup

### Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- Docker (optional for containerized setup)

### Steps

1. **Clone the Repository**

   ```bash
   git clone https://github.com/your-username/voteitup.git
   cd voteitup
   ```

2. **Set Up the Backend**
   - Navigate to the backend folder:

     ```bash
     cd backend
     ```

   - Install dependencies:

     ```bash
     npm install
     ```

   - Set up the database connection in `.env`:

     ```env
     DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/voteitup
     ```

   - Run migrations and start the server:

     ```bash
     npx prisma migrate dev
     npm run start:dev
     ```

3. **Set Up the Dashboard**
   - Navigate to the dashboard folder:

     ```bash
     cd dashboard
     ```

   - Install dependencies:

     ```bash
     npm install
     ```

   - Start the development server:

     ```bash
     npm run dev
     ```

4. **Set Up the Landing Page**
   - Navigate to the landing-page folder:

     ```bash
     cd landing-page
     ```

   - Install dependencies:

     ```bash
     npm install
     ```

   - Start the development server:

     ```bash
     npm run dev
     ```

---

## Features

### Landing Page

- Responsive design for all screen sizes.
- Information about the platform’s features.
- Blog for campaign coverage and insights.

### Backend

- User authentication and authorization.
- Campaign and voting management.
- Database schema management with Prisma.

### Dashboard

- User-friendly admin interface.
- Real-time voting results.
- Campaign creation and analytics.

---

## Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository.
2. Create a feature branch:

   ```bash
   git checkout -b feature/your-feature
   ```

3. Commit your changes:

   ```bash
   git commit -m "Add your message here"
   ```

4. Push to the branch:

   ```bash
   git push origin feature/your-feature
   ```

5. Open a pull request.

---
