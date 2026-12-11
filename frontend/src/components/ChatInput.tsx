import { ArrowUp, LoaderCircle } from "lucide-react";
import type { FormEvent, KeyboardEvent } from "react";
import { useState } from "react";

interface ChatInputProps {
  disabled: boolean;
  onSend: (question: string) => void;
}

export default function ChatInput({ disabled, onSend }: ChatInputProps) {
  const [question, setQuestion] = useState("");

  function send() {
    const trimmed = question.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setQuestion("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-3xl">
      <div className="flex items-end gap-3 rounded-2xl border border-line bg-white p-2 pl-4 shadow-soft focus-within:border-primary/40">
        <textarea
          aria-label="Ask about your document"
          placeholder="Ask a question about your document…"
          rows={1}
          value={question}
          disabled={disabled}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={handleKeyDown}
          className="max-h-36 min-h-[42px] flex-1 resize-y bg-transparent py-2.5 text-sm leading-5 text-ink outline-none placeholder:text-muted/80 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={disabled || !question.trim()}
          aria-label={disabled ? "Waiting for answer" : "Send question"}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-[#D8D0E2]"
        >
          {disabled ? (
            <LoaderCircle size={18} className="animate-spin" />
          ) : (
            <ArrowUp size={19} />
          )}
        </button>
      </div>
      <p className="mt-2 text-center text-[11px] text-muted">
        Answers are based on the content available to the document library.
      </p>
    </form>
  );
}
