import { Logo } from "../logo";
import { ElementSideBar } from "./element-sidebar";

interface SideBarProps {
  isMobile?: boolean;
}

export const SideBar = ({ isMobile = false }: SideBarProps) => {
  return (
    <div
      className={`
            h-screen px-4 py-3 bg-teal-700 flex flex-col items-center gap-1 z-50
            ${isMobile ? "w-full" : "w-64 fixed"}
            `}
    >
      <Logo className="rounded-full w-16 h-10" />
      <ElementSideBar isHovered />
    </div>
  );
};
