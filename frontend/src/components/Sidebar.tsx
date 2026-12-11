import { FileText, LoaderCircle, Sparkles, Upload } from "lucide-react";
import type { ChangeEvent } from "react";
import type { UploadedDocument } from "../types";

interface SidebarProps {
  document: UploadedDocument | null;
  uploading: boolean;
  error: string | null;
  onUpload: (file: File) => void;
  mobileOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({
  document,
  uploading,
  error,
  onUpload,
  mobileOpen,
  onClose,
}: SidebarProps) {
  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (file) {
      onUpload(file);
      onClose();
    }
    event.currentTarget.value = "";
  }

  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-ink/25 md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[280px] flex-col border-r border-line bg-sidebar px-5 py-6 transition-transform duration-200 md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 px-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-primary text-white">
            <FileText size={20} strokeWidth={2.2} />
          </div>
          <div>
            <p className="font-semibold tracking-tight text-ink">Ask My Docs</p>
            <p className="text-xs text-muted">Your quiet reading room</p>
          </div>
        </div>

        <div className="mt-10">
          <p className="mb-3 px-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            Your library
          </p>
          <div className="rounded-2xl border border-white/80 bg-white/70 p-4 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-medium text-ink">
              <Upload size={16} className="text-primary" />
              Add a document
            </div>
            <p className="mt-2 text-xs leading-5 text-muted">
              Upload a PDF and explore what’s inside.
            </p>
            <label
              className={`mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary/90 ${
                uploading ? "pointer-events-none opacity-70" : ""
              }`}
            >
              {uploading ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Upload size={15} />
              )}
              {uploading ? "Reading your PDF…" : "Choose PDF"}
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                disabled={uploading}
                onChange={handleFileChange}
              />
            </label>
            {error && (
              <p role="alert" className="mt-3 text-xs leading-5 text-red-700">
                {error}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6">
          <p className="mb-3 px-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            Recently added
          </p>
          {document ? (
            <div className="flex items-start gap-3 rounded-xl px-2 py-2.5">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                <FileText size={17} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-ink">
                  {document.name}
                </span>
                <span className="mt-1 block text-xs text-muted">
                  {document.chunks}{" "}
                  {document.chunks === 1 ? "passage" : "passages"} indexed
                </span>
              </span>
            </div>
          ) : (
            <p className="px-2 text-xs leading-5 text-muted">
              Your uploaded PDF will appear here.
            </p>
          )}
        </div>

        <div className="mt-auto rounded-2xl bg-white/65 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-ink">
            <Sparkles size={16} className="text-primary" />
            Thoughtful answers
          </div>
          <p className="mt-2 text-xs leading-5 text-muted">
            Answers are grounded in the passages retrieved from your documents.
          </p>
        </div>
      </aside>
    </>
  );
}
