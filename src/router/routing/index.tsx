import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Fragment, Suspense } from "react";

import RouteWrapper from "../wrapper";
import { IRouteProps } from "@/utils/types/router";
import { WrapperRouter } from "../wrapperRouter";

const Routing = () => {
  const routes = WrapperRouter();
  return (
    <BrowserRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Suspense fallback={<p>Carregando...</p>}>
        <Routes>
          {routes.map((path) => (
            <Fragment key={path.path}>{build(path)}</Fragment>
          ))}
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

const build = (router: IRouteProps): React.ReactNode => {
  if (!router.children) {
    return (
      <Route
        key={router.path}
        path={router.path}
        element={
          <RouteWrapper
            visibility={router.visibility}
            element={router.element}
          />
        }
      />
    );
  }
  return (
    <Route
      key={router.path}
      path={router.path}
      element={
        <RouteWrapper visibility={router.visibility} element={router.element} />
      }
    >
      {router.children?.map((outlet) => build(outlet))}
    </Route>
  );
};
export default Routing;
