import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  FileText,
  HardDrive,
  MessageSquareText,
  Search,
} from "lucide-react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";

const FEATURES = [
  {
    icon: HardDrive,
    title: "Upload documents",
    description: "PDF, DOCX, TXT, and Markdown — up to 20 MB each.",
  },
  {
    icon: Search,
    title: "Search your files",
    description:
      "Semantic search finds the right passages, ranked by relevance.",
  },
  {
    icon: MessageSquareText,
    title: "Ask questions",
    description: "Grounded answers with the source chunks shown alongside.",
  },
] as const;

export function HeroPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-background to-slate-100 px-4">
      <Card className="w-full max-w-xl text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-white">
          <FileText className="h-8 w-8" />
        </span>

        <h1 className="mt-5 text-3xl font-semibold text-text">RAG Assistant</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-text-muted">
          A private assistant for your own documents. Upload files, then search
          and ask questions whose answers are grounded in what you gave it.
        </p>

        <ul className="mx-auto mt-7 grid max-w-sm gap-3 text-left">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <Icon className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-sm font-medium text-text">
                  {title}
                </span>
                <span className="block text-xs text-text-muted">
                  {description}
                </span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-8">
          <Button
            size="lg"
            icon={<ArrowRight className="h-4 w-4" />}
            onClick={() => navigate("/upload")}
          >
            Continue
          </Button>
        </div>
      </Card>
    </div>
  );
}
