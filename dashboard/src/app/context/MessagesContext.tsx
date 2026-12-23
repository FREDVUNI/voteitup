"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { apiFetch } from "../lib/api";
import { useAuth } from "./AuthContext";

const POLL_MS = 15000;

interface MessagesContextValue {
  unreadCount: number;
  supportUnreadCount: number;
  notificationsEnabled: boolean;
  requestNotificationPermission: () => void;
}

const MessagesContext = createContext<MessagesContextValue>({
  unreadCount: 0,
  supportUnreadCount: 0,
  notificationsEnabled: false,
  requestNotificationPermission: () => {},
});

export function MessagesProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const previousCountRef = useRef<number | null>(null);
  const previousSupportCountRef = useRef<number | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [supportUnreadCount, setSupportUnreadCount] = useState(0);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setNotificationsEnabled(Notification.permission === "granted");
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated || user?.role === "SUPER_ADMIN") {
      setUnreadCount(0);
      previousCountRef.current = null;
      return;
    }

    let cancelled = false;

    function poll() {
      apiFetch<{ count: number }>("/messages/unread-count")
        .then(({ count }) => {
          if (cancelled) return;
          const prev = previousCountRef.current;
          if (
            prev !== null &&
            count > prev &&
            typeof window !== "undefined" &&
            "Notification" in window &&
            Notification.permission === "granted" &&
            !pathnameRef.current.startsWith("/dashboard/messages")
          ) {
            const notification = new Notification("New message on VoteItUp", {
              body: "You have a new message waiting.",
              icon: "/images/logo-icon.png",
            });
            notification.onclick = () => {
              window.focus();
              window.location.href = "/dashboard/messages";
            };
          }
          previousCountRef.current = count;
          setUnreadCount(count);
        })
        .catch(() => {});
    }

    poll();
    const interval = setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [isAuthenticated, user?.role]);

  useEffect(() => {
    if (
      !isAuthenticated ||
      (user?.role !== "SCHOOL_ADMIN" && user?.role !== "SUPER_ADMIN")
    ) {
      setSupportUnreadCount(0);
      previousSupportCountRef.current = null;
      return;
    }

    let cancelled = false;

    function poll() {
      apiFetch<{ count: number }>("/support/unread-count")
        .then(({ count }) => {
          if (cancelled) return;
          const prev = previousSupportCountRef.current;
          if (
            prev !== null &&
            count > prev &&
            typeof window !== "undefined" &&
            "Notification" in window &&
            Notification.permission === "granted" &&
            !pathnameRef.current.startsWith("/dashboard/support")
          ) {
            const notification = new Notification(
              "New support message on VoteItUp",
              {
                body: "You have a new support message waiting.",
                icon: "/images/logo-icon.png",
              },
            );
            notification.onclick = () => {
              window.focus();
              window.location.href = "/dashboard/support";
            };
          }
          previousSupportCountRef.current = count;
          setSupportUnreadCount(count);
        })
        .catch(() => {});
    }

    poll();
    const interval = setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [isAuthenticated, user?.role]);

  function requestNotificationPermission() {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    Notification.requestPermission().then((permission) => {
      setNotificationsEnabled(permission === "granted");
    });
  }

  return (
    <MessagesContext.Provider
      value={{
        unreadCount,
        supportUnreadCount,
        notificationsEnabled,
        requestNotificationPermission,
      }}
    >
      {children}
    </MessagesContext.Provider>
  );
}

export function useMessages() {
  return useContext(MessagesContext);
}
