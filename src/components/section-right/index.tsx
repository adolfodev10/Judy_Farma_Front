import { SignInForm } from "../auth/sign-in";

export default function SectionRight() {
  return (
    <section className="text-black w-full md:w-full h-screen mt-0 px-5   flex flex-col  items-center justify-center overflow-y-auto [&::-webkit-scrollbar]:hidden sm:overflow-hidden">
      <div className="w-full md:w-[500px]  flex items-center justify-center px-0 dark:shadow-none dark:border  rounded-md">
        <SignInForm />
      </div>
    </section>
  );
}
