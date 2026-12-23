"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "./api";
import { MentionableUser } from "./types";

export function useMentionableUsers(): MentionableUser[] {
  const [users, setUsers] = useState<MentionableUser[]>([]);

  useEffect(() => {
    apiFetch<MentionableUser[]>("/users/mentionable")
      .then(setUsers)
      .catch(() => setUsers([]));
  }, []);

  return users;
}
