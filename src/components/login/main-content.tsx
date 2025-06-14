import { SectionLeft } from "../section-left";
import LoginForm from "./form";

export default function MainContent() {
  return (
    <main className="flex w-full items-center gap-2">
      <SectionLeft />
      <>
        <LoginForm />
      </>
    </main>
  );
}
