"use client";

import { useAuth } from "../../context/AuthContext";
import VoterThread from "./VoterThread";
import AdminInbox from "./AdminInbox";

export default function MessagesPage() {
  const { user } = useAuth();

  if (user?.role === "SCHOOL_ADMIN") {
    return <AdminInbox />;
  }
  return <VoterThread />;
}
