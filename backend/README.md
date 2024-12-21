# **Backend Setup**

## Steps

1. **Navigate to the Backend Directory**:

   ```bash
   cd backend
   ```

2. **Install Dependencies**:

   ```bash
   npm install @nestjs/core @nestjs/common @nestjs/cli @nestjs/config @nestjs/typeorm @prisma/client
   npm install -D prisma
   ```

3. **Initialize Prisma**:

   ```bash
   npx prisma init
   ```

4. **Set Up Database**:
   - Update `prisma/schema.prisma`:

     ```prisma
     datasource db {
       provider = "postgresql"
       url      = env("DATABASE_URL")
     }

     generator client {
       provider = "prisma-client-js"
     }

     model User {
       id        Int      @id @default(autoincrement())
       email     String   @unique
       password  String
       createdAt DateTime @default(now())
     }
     ```

   - Add `.env` file:

     ```env
     DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/voteitup
     ```

5. **Generate Prisma Client**:

   ```bash
   npx prisma generate
   ```

6. **Run Database Migrations**:

   ```bash
   npx prisma migrate dev --name init
   ```

7. **Start the Backend**:

   ```bash
   npm run start:dev
   ```
