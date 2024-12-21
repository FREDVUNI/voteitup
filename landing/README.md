# **Landing Page Setup**

## Steps

1. **Navigate to the Landing Page Directory**:

   ```bash
   cd ../landing-page
   ```

2. **Install Dependencies**:

   ```bash
   npm install tailwindcss postcss autoprefixer
   npx tailwindcss init
   ```

3. **Add Basic Tailwind Configuration**:
   - Update `tailwind.config.js`:

     ```javascript
     module.exports = {
       content: ['./pages/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
       theme: {
         extend: {},
       },
       plugins: [],
     };
     ```

4. **Create a Simple Landing Page**:
   - Update `pages/index.tsx`:

     ```tsx
     export default function Home() {
       return (
         <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-500 to-purple-600 text-white">
           <h1 className="text-4xl font-bold">Welcome to VoteItUp!</h1>
         </div>
       );
     }
     ```

5. **Start the Landing Page**:

   ```bash
   npm run dev
   ```

---
