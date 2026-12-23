"use client";

import { ChangeEvent, KeyboardEvent, useState } from "react";
import { MentionableUser } from "./types";

type FieldElement = HTMLInputElement | HTMLTextAreaElement;

export function useMentionAutocomplete(
  value: string,
  onChange: (value: string) => void,
  users: MentionableUser[],
) {
  const [query, setQuery] = useState<string | null>(null);
  const [mentionStart, setMentionStart] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const suggestions =
    query !== null
      ? users
          .filter((u) => u.name.toLowerCase().includes(query.toLowerCase()))
          .slice(0, 6)
      : [];

  function detect(text: string, cursor: number) {
    const uptoCursor = text.slice(0, cursor);
    const match = uptoCursor.match(/(?:^|\s)@([\w.'-]*)$/);
    if (match) {
      setQuery(match[1]);
      setMentionStart(cursor - match[1].length - 1);
      setActiveIndex(0);
    } else {
      setQuery(null);
    }
  }

  function handleChange(e: ChangeEvent<FieldElement>) {
    onChange(e.target.value);
    detect(e.target.value, e.target.selectionStart ?? e.target.value.length);
  }

  function handleClick(e: { currentTarget: FieldElement }) {
    detect(value, e.currentTarget.selectionStart ?? 0);
  }

  function select(user: MentionableUser, field: FieldElement | null) {
    const before = value.slice(0, mentionStart);
    const after = value.slice(mentionStart + 1 + (query?.length ?? 0));
    const inserted = `@${user.name} `;
    onChange(`${before}${inserted}${after}`);
    setQuery(null);
    requestAnimationFrame(() => {
      const pos = before.length + inserted.length;
      field?.focus();
      field?.setSelectionRange(pos, pos);
    });
  }

  function handleKeyDown(e: KeyboardEvent<FieldElement>, field: FieldElement | null) {
    if (query === null || suggestions.length === 0) return false;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % suggestions.length);
      return true;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + suggestions.length) % suggestions.length);
      return true;
    }
    if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      select(suggestions[activeIndex], field);
      return true;
    }
    if (e.key === "Escape") {
      setQuery(null);
      return true;
    }
    return false;
  }

  return {
    isOpen: query !== null && suggestions.length > 0,
    suggestions,
    activeIndex,
    handleChange,
    handleClick,
    handleKeyDown,
    select,
    close: () => setQuery(null),
  };
}
