"use client";

import { useEffect, useState } from "react";

const SESSION_FLAG = "voteitup_session";

function hasSessionCookie(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split(";")
    .some((part) => part.trim().startsWith(`${SESSION_FLAG}=`));
}

// The dashboard app (a different port/origin) sets a boolean presence
// cookie, never the real JWT, so this marketing site can tell a signed-in
// visitor apart from a signed-out one without sharing any secret.
export function useIsLoggedIn(): boolean {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(hasSessionCookie());
  }, []);

  return isLoggedIn;
}
