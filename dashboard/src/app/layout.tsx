import "./globals.css";
import { Poppins } from "next/font/google";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { MessagesProvider } from "./context/MessagesContext";

const poppins = Poppins({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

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
      <body className={poppins.className}>
        <AuthProvider>
          <ToastProvider>
            <MessagesProvider>{children}</MessagesProvider>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
