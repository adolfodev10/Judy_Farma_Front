import { Logo } from "../logo";
import { ElementSideBar } from "./element-sidebar";

interface SideBarProps {
  isMobile?: boolean;
}

export const SideBar = ({ isMobile = false }: SideBarProps) => {
  return (
    <div
      className={`
            h-screen px-4 py-3 bg-kwenda flex flex-col items-center gap-1 z-50
            ${isMobile ? "w-full" : "w-64 fixed"}
            `}
    >
      <Logo />
      <ElementSideBar isHovered />
    </div>
  );
};
