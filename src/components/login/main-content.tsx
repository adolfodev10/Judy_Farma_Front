import { SignInForm } from "../auth/sign-in";

export default function MainContent() {
  return (
    <main className="flex w-full min-h-screen bg-gray-50">
      <section className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-[420px]">
          <SignInForm />
        </div>
      </section>
    </main>
  );
}