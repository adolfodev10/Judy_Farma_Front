import { Outlet } from "react-router-dom";

export const MainLayout = () => {
  return (
    <section className="flex">
      <div className="flex flex-col">
        <div className="flex flex-col">
          <Outlet />
        </div>
      </div>
    </section>
  );
};
