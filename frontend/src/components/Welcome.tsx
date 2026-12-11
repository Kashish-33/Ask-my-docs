import { ArrowUpRight, BookOpenText, SearchCheck } from "lucide-react";

const suggestions = [
  {
    icon: BookOpenText,
    label: "Give me a thoughtful summary",
    question: "Can you summarize the main ideas in this document?",
  },
  {
    icon: SearchCheck,
    label: "Find a specific detail",
    question: "What are the most important details I should know?",
  },
  {
    icon: ArrowUpRight,
    label: "Explore the key takeaways",
    question: "What are the key takeaways from this document?",
  },
];

interface WelcomeProps {
  onSelectQuestion: (question: string) => void;
}

export default function Welcome({ onSelectQuestion }: WelcomeProps) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center px-5 pb-10 pt-16 sm:px-8">
      <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-[20px] bg-accent text-primary">
        <BookOpenText size={27} strokeWidth={1.7} />
      </div>
      <p className="mb-3 text-sm font-medium text-primary">A little more clarity</p>
      <h1 className="max-w-xl text-3xl font-semibold leading-tight tracking-[-0.04em] text-ink sm:text-[40px]">
        Make room for better questions.
      </h1>
      <p className="mt-4 max-w-lg text-[15px] leading-7 text-muted">
        Add a PDF, then ask what you’d like to understand. Your answers will
        include the passages they’re based on.
      </p>

      <div className="mt-10">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.13em] text-muted">
          A few places to begin
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {suggestions.map(({ icon: Icon, label, question }) => (
            <button
              key={label}
              onClick={() => onSelectQuestion(question)}
              className="group min-h-[112px] rounded-2xl border border-line bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-soft"
            >
              <Icon size={18} className="text-primary" strokeWidth={1.8} />
              <span className="mt-5 flex items-center justify-between gap-2 text-sm font-medium text-ink">
                {label}
                <ArrowUpRight
                  size={15}
                  className="shrink-0 text-muted transition group-hover:text-primary"
                />
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
