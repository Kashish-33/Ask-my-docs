import { Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ChatInput from "./components/ChatInput";
import ChatMessage from "./components/ChatMessage";
import Sidebar from "./components/Sidebar";
import Welcome from "./components/Welcome";
import { askQuestion, uploadDocument } from "./services/api";
import type { ChatTurn, UploadedDocument } from "./types";

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export default function App() {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [document, setDocument] = useState<UploadedDocument | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const conversationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    conversationRef.current?.scrollTo({
      top: conversationRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [turns]);

  async function handleUpload(file: File) {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setUploadError("Please choose a PDF file.");
      return;
    }

    setUploading(true);
    setUploadError(null);
    try {
      const response = await uploadDocument(file);
      setDocument({ name: file.name, chunks: response.chunks });
      setTurns([]);
    } catch (error) {
      setUploadError(getErrorMessage(error));
    } finally {
      setUploading(false);
    }
  }

  async function handleAsk(question: string) {
    const id = crypto.randomUUID();
    setAsking(true);
    setTurns((current) => [...current, { id, question }]);
    try {
      const response = await askQuestion(question);
      setTurns((current) =>
        current.map((turn) =>
          turn.id === id
            ? {
                ...turn,
                answer: response.answer,
                confidence: response.confidence_score,
                retries: response.retries_used,
                chunks: response.top_chunks,
              }
            : turn,
        ),
      );
    } catch (error) {
      const message = getErrorMessage(error);
      setTurns((current) =>
        current.map((turn) =>
          turn.id === id ? { ...turn, error: message } : turn,
        ),
      );
    } finally {
      setAsking(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Sidebar
        document={document}
        uploading={uploading || asking}
        error={uploadError}
        onUpload={handleUpload}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <main className="flex h-screen h-dvh min-h-screen flex-col overflow-hidden md:pl-[280px]">
        <header className="sticky top-0 z-20 flex h-[68px] shrink-0 items-center border-b border-line/80 bg-canvas/95 px-4 backdrop-blur-sm sm:px-8 md:px-10">
          <button
            aria-label="Open navigation"
            onClick={() => setMobileOpen(true)}
            className="mr-3 flex h-9 w-9 items-center justify-center rounded-xl text-muted hover:bg-sidebar md:hidden"
          >
            <Menu size={20} />
          </button>
          <div>
            <p className="text-sm font-semibold text-ink">Your conversation</p>
            <p className="mt-0.5 text-xs text-muted">
              {document ? `Exploring ${document.name}` : "A space for your questions"}
            </p>
          </div>
        </header>

        <div
          ref={conversationRef}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto"
        >
          {turns.length === 0 ? (
            <Welcome onSelectQuestion={handleAsk} />
          ) : (
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-9 px-5 py-8 sm:px-8 sm:py-10">
              {turns.map((turn) => (
                <ChatMessage key={turn.id} turn={turn} />
              ))}
            </div>
          )}
        </div>

        <div className="sticky bottom-0 z-10 shrink-0 border-t border-line/70 bg-canvas/95 px-4 pb-4 pt-3 backdrop-blur-sm sm:px-8 sm:pb-5 md:px-10">
          <ChatInput disabled={asking || uploading} onSend={handleAsk} />
        </div>
      </main>
    </div>
  );
}
