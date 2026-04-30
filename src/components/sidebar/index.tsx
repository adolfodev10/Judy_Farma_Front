import { ElementSideBar } from "./element-sidebar";

interface SideBarProps {
  isMobile?: boolean;
}

export const SideBar = ({ isMobile = false }: SideBarProps) => {
  return (
    <div
      className={`
            h-screen px-4 bg-teal-700 flex flex-col items-center gap-1 z-50
            ${isMobile ? "w-full" : "w-64 fixed"}
            `}
    >
      <div className="py-5">
        <h1 className="font-semibold text-teal-300 text-xl mb-4">SysFarma</h1>
      </div>
      <ElementSideBar isHovered />
    </div>
  );
};
