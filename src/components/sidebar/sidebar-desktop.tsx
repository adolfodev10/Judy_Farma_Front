import {PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { ElementSideBar } from "./element-sidebar";
import { cn } from "@/lib/utils";

interface SidebarDesktopProps {
  isExpanded: boolean;
  onToggle: () => void;
}

export const SidebarDesktop = ({ isExpanded, onToggle }: SidebarDesktopProps) => {
  return (
    <aside
      className={cn(
        "h-screen bg-teal-700 flex flex-col items-center gap-1 transition-all duration-300 ease-in-out fixed left-0 top-0 z-50",
        isExpanded ? "w-64 px-4" : "w-20 px-2"
      )}
    >
      {/* Logo e botão de toggle */}
      <div className={cn(
        "py-5 flex items-center w-full",
        isExpanded ? "justify-between" : "justify-center flex-col gap-2"
      )}>
        {isExpanded ? (
          <h1 className="font-semibold text-teal-300 text-xl">SysFarma</h1>
        ) : (
          <h1 className="font-semibold text-teal-300 text-xl">SF</h1>
        )}
        
        <button
          onClick={onToggle}
          className="p-2 rounded-lg hover:bg-teal-600 transition-colors text-white"
          title={isExpanded ? "Recolher menu" : "Expandir menu"}
        >
          {isExpanded ? (
            <PanelLeftClose className="w-5 h-5" />
          ) : (
            <PanelLeftOpen className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Menu de navegação */}
      <div className="flex-1 w-full overflow-y-auto">
        <ElementSideBar isHovered={isExpanded} />
      </div>

      {/* Rodapé da sidebar */}
      <div className="py-4 w-full">
        <div className={cn(
          "text-teal-200 text-xs text-center",
          !isExpanded && "hidden"
        )}>
          v1.0.0
        </div>
      </div>
    </aside>
  );
};