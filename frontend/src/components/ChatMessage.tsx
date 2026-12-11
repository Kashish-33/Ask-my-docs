import { ChevronDown, FileText, Sparkles } from "lucide-react";
import type { ChatTurn } from "../types";

interface ChatMessageProps {
  turn: ChatTurn;
}

export default function ChatMessage({ turn }: ChatMessageProps) {
  return (
    <article className="space-y-5">
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-3 text-[15px] leading-6 text-white shadow-sm sm:max-w-[76%]">
          {turn.question}
        </div>
      </div>

      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
          <Sparkles size={16} />
        </div>
        <div className="min-w-0 flex-1 pt-1">
          {turn.answer !== undefined ? (
            <>
              <p className="whitespace-pre-wrap text-[15px] leading-7 text-ink">
                {turn.answer}
              </p>
              {turn.confidence !== undefined && (
                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                  <span
                    className={`rounded-full px-2.5 py-1 font-medium ${
                      turn.confidence >= 4
                        ? "bg-[#EEF5EF] text-[#456C4B]"
                        : "bg-accent text-[#8A5E78]"
                    }`}
                  >
                    Confidence {turn.confidence}/5
                  </span>
                  {turn.retries !== undefined && (
                    <span>
                      {turn.retries}{" "}
                      {turn.retries === 1 ? "retry" : "retries"}
                    </span>
                  )}
                </div>
              )}
              {turn.chunks && turn.chunks.length > 0 && (
                <details className="group mt-5 overflow-hidden rounded-xl border border-line bg-white">
                  <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-medium text-ink marker:hidden">
                    <FileText size={16} className="text-primary" />
                    Sources
                    <span className="text-xs font-normal text-muted">
                      {turn.chunks.length}{" "}
                      {turn.chunks.length === 1 ? "passage" : "passages"}
                    </span>
                    <ChevronDown
                      size={16}
                      className="ml-auto text-muted transition-transform group-open:rotate-180"
                    />
                  </summary>
                  <div className="space-y-3 border-t border-line px-4 py-3">
                    {turn.chunks.map((chunk, index) => (
                      <div key={`${turn.id}-source-${index}`}>
                        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
                          Passage {index + 1}
                        </p>
                        <p className="whitespace-pre-wrap text-sm leading-6 text-muted">
                          {chunk}
                        </p>
                      </div>
                    ))}
                  </div>
                </details>
              )}
            </>
          ) : turn.error ? (
            <p role="alert" className="text-sm leading-6 text-red-700">
              {turn.error}
            </p>
          ) : (
            <div
              className="flex items-center gap-2 text-sm text-muted"
              role="status"
              aria-live="polite"
            >
              <span className="flex gap-1">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary/70" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary/70 [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary/70 [animation-delay:300ms]" />
              </span>
              Finding an answer…
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
