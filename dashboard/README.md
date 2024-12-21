
# *Dashboard Setup**

## Steps

1. **Navigate to the Dashboard Directory**:

   ```bash
   cd ../dashboard
   ```

2. **Install Dependencies**:

   ```bash
   npm install @prisma/client axios react-query tailwindcss postcss autoprefixer
   ```

3. **Initialize Tailwind CSS**:

   ```bash
   npx tailwindcss init
   ```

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

4. **Create a Basic Layout**:
   - Add a `components/Layout.tsx` file for consistent UI:

     ```tsx
     const Layout = ({ children }: { children: React.ReactNode }) => {
       return (
         <div className="min-h-screen bg-gray-100">
           <header className="bg-blue-600 text-white p-4">VoteItUp Dashboard</header>
           <main className="p-4">{children}</main>
         </div>
       );
     };

     export default Layout;
     ```

5. **Start the Dashboard**:

   ```bash
   npm run dev
   ```
