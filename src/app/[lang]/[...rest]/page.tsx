import { notFound } from "next/navigation";

// Any unknown path under /[lang] shows the styled 404 page.
export default function CatchAll() {
  notFound();
}
