import { cn } from "@/lib/utils";
import clsx from "clsx";
import { Search } from "lucide-react";
import * as React from "react";
import { Input, InputProps } from "./input";

interface SearchInputProps extends InputProps {
  onTextChange?: (text: string) => void;
}

const SearchInput = React.forwardRef<
  HTMLInputElement,
  SearchInputProps & { containerClassName?: string }
>(({ onTextChange, containerClassName, className, onFocus, ...rest }, ref) => {
  const [isFocused, setIsFocused] = React.useState(false);

  return (
    <div
      className={cn(
        "flex items-center min-w-2 border pl-3 rounded-md bg-white drop-shadow-none",
        {
          "drop-shadow-sm ring-2 ring-offset-1/2 ": isFocused,
        },
        containerClassName
      )}
    >
      <Search
        className={`text-gray-500 size-[15px] 2xl:size-[20px] ${
          isFocused ? "text-black" : "text-gray-500"
        }`}
      />
      <Input
        onFocus={(e) => {
          setIsFocused(true);
          onFocus?.(e);
        }}
        onBlur={() => setIsFocused(false)}
        ref={ref}
        onChange={(e) => onTextChange?.(e.target.value)}
        className={clsx(
          "min-w-min w-full h-[38px] 2xl:h-[42px] focus-visible:ring-0 focus-visible:ring-offset-0 text-black peer border-none text-sm 2xl:text-lg",
          className
        )}
        placeholder="Pesquisar..."
        {...rest}
      />
    </div>
  );
});

export default SearchInput;
