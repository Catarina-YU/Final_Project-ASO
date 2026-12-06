"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { CloseIcon } from "./icons";
import { IconButton } from "./button";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Diálogo modal nativo (`<dialog>`): foco preso, Esc e clique no fundo fecham. */
export function Modal({ title, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl bg-card p-0 text-ink shadow-xl backdrop:bg-ink/30 backdrop:backdrop-blur-[2px]"
    >
      <div className="max-h-[90dvh] overflow-y-auto p-6">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-lg font-semibold">
            {title}
          </h2>
          <IconButton label="Fechar" onClick={onClose}>
            <CloseIcon width={18} height={18} />
          </IconButton>
        </div>
        {children}
      </div>
    </dialog>
  );
}
