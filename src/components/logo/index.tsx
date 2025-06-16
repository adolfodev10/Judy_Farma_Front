import JudyFarmaIcon from "/logo.svg";
export const Logo = ({ className }: { className?: string }) => {
  return (
    <img
      src={JudyFarmaIcon}
      height={70}
      width={70}
      alt="Judy-Farma Icon"
      className={className}
      onDragStart={(event) => event.preventDefault()}
    />
  );
};
