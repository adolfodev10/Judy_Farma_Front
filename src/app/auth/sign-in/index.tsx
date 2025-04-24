import { SignInForm } from "@/components/auth/sign-in";
import { Link } from "react-router-dom";

const SignIn = () => {
  return (
    <section className="text-black w-full md:w-full h-full mt-0 px-5 space-y-3 sm:space-y-6 flex flex-col  items-center justify-center overflow-y-auto [&::-webkit-scrollbar]:hidden sm:overflow-hidden">
      <section className="flex flex-col items-center mt-0 sm:mt-0">
        <Link to={"/"}>
          <img
            draggable={false}
            alt="Judy Farma Logo"
            src="/favicon.svg"
            width={60}
            height={60}
            fetchPriority="auto"
            className="size-[55px] sm:w-[60px] sm:h-[60px] block lg:hidden"
          />
        </Link>
        <h1 className="text-sm dark:text-white sm:text-2xl font-semibold text-center">
          Bem-vindo ao Sistema de Gestão JudyFarma
        </h1>
      </section>

      <div className="w-full md:w-[500px] h-[400px] flex items-center justify-center px-0 dark:shadow-none dark:border shadow-[0px_0px_8px_gainsboro] rounded-md">
        <SignInForm />
      </div>
    </section>
  );
};

export default SignIn;
