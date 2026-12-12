import { useContext } from "react";
import { PageContext } from "./RouterProvider";
export function Outlet() {
  return useContext(PageContext);
}
