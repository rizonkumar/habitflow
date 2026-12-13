"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Kbd } from "@/components/ui/kbd";
import { Spinner } from "@/components/ui/spinner";
import { useCreateTodo, type TodoInput } from "./api";

type InlineComposerProps = {
  placeholder?: string;
  defaults?: Partial<TodoInput>;
};

/** Type and press Enter. The fastest way to capture a task without leaving the list. */
export const InlineComposer = ({ placeholder = "Add a task", defaults }: InlineComposerProps) => {
  const [title, setTitle] = useState("");
  const create = useCreateTodo();

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const trimmed = title.trim();
        if (!trimmed) return;
        create.mutate({ ...defaults, title: trimmed }, { onSuccess: () => setTitle("") });
      }}
      className="flex h-10 items-center gap-3 px-3"
    >
      <span className="flex size-4 items-center justify-center text-fg-subtle">
        {create.isPending ? <Spinner size={14} /> : <Icon name="add" size={16} />}
      </span>
      <label htmlFor="inline-composer" className="sr-only">
        {placeholder}
      </label>
      <input
        id="inline-composer"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder={placeholder}
        maxLength={200}
        autoComplete="off"
        className="h-full flex-1 bg-transparent text-sm outline-none placeholder:text-fg-subtle"
      />
      {title && <Kbd keys={["enter"]} />}
    </form>
  );
};
