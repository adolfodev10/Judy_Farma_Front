import { IRouteWrapperProps } from "@/utils/types/router";
import Cookies from "js-cookie";
import { Navigate, useLocation } from "react-router-dom";

const RouteWrapper = ({ element: Element, visibility }: IRouteWrapperProps) => {
  const token = Cookies.get("authJudy-token");
  const users =
    Cookies.get("authJudy-user") || localStorage.getItem("authJudy-user");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const location: any = useLocation();

  const from = location.state?.from?.pathname || "/";

  if ((!token || !users) && visibility === "private") {
    return <Navigate to="/auth/sign-in" state={{ from: location }} />;
  }
  if (token && users && visibility === "auth") {
    return <Navigate to={from} replace />;
  }
  return <Element />;
};
export default RouteWrapper;
