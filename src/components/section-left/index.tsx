import imgLogin from "../../assets/graphic.avif";
export const SectionLeft = () => {
  return (
    <section className="hidden lg:flex md:hidden w-full items-center p-2 h-screen">
      <div className="flex items-center m-auto space-x-4">
        <div className="space-y-2">
          <img className="w-[35rem]" src={imgLogin} alt="Foto de Login" />
        </div>
      </div>
    </section>
  );
};
