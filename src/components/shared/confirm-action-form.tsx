"use client";

import type { FormEvent, ReactNode } from "react";

type Props = {
  action: (formData: FormData) => void | Promise<void>;
  prompt: string;
  className?: string;
  children: ReactNode;
};

export function ConfirmActionForm({
  action,
  prompt,
  className,
  children,
}: Props) {
  function confirmSubmit(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm(prompt)) {
      event.preventDefault();
    }
  }

  return (
    <form action={action} onSubmit={confirmSubmit} className={className}>
      {children}
    </form>
  );
}
