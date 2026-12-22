import "./globals.css";
import { Inter } from "next/font/google";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "VoteItUp - Campaign Smart, Vote Easy",
  description:
    "VoteItUp is the ultimate SaaS solution for schools to run campaigns and voting processes seamlessly.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
