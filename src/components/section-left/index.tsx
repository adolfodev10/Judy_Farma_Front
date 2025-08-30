// import imgLogin from "../../assets/graphic.avif";
export const SectionLeft = () => {
  return (
    <section className="hidden bg-black lg:flex md:hidden w-full items-center p-2 h-screen">
      <div className="flex items-center m-auto space-x-4">
        <div className="space-y-2">
          <h1 className="font-bold text-center text-white text-2xl">Judy Farma</h1>
          <h2 className="font-medium text-center text-white">
          O melhor sistema de controle para farmácias
          </h2>
          <p className="text-center text-sm text-cyan-600">
            Desfrute do nosso sistema e vive a segurança no controle dos seus produtos!
          </p>
          {/* <img className="w-[35rem]" src={imgLogin} alt="Foto de Login" /> */}
        </div>
      </div>
    </section>
  );
};
