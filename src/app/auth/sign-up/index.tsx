import { SignUpForm } from "@/components/auth/sign-up";
import { CitationFarma } from "@/components/tools/citation-farma";
// import { Link } from "react-router-dom"

const SignUp = () => {
  return (
    <section className="text-black w-full px-4 py-6 md:px-8 md:py-10 flex flex-col space-y-5 justify-center items-center [&::-webkit-scrollbar]:hidden">
      <span className="text-2xl md:text-3xl font-semibold text-center flex flex-col justify-center items-center pt-40 xss:pt-0 lg:pt-11 lgg:pt-1 sm:pt-1 mt-20 sm:mt-0 xs:text-[10px]">
        <span className="text-sm sm:text-center sm:w-[200px] dark:text-white sm:text-lg md:text-2xl">
        Registar-se à farmácia
        </span>
      </span>
        <CitationFarma />
        <div className="w-[95%] md:w-[500px] sm:px-8 max-h-max py-4 flex flex-col items-center justify-center px-0 md:px-6 dark:shadow-none dark:border shadow-[0px_0px_8px_gainsboro] rounded-md">
          <SignUpForm />
        </div>
    </section>
  );
};
export default SignUp;
