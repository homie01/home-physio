import { HashRouter } from "react-router-dom";
import { AppRoutes } from "@/routes";
import { ScrollToTop, ToastHost } from "@/components/common/misc";

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <AppRoutes />
      <ToastHost />
    </HashRouter>
  );
}
