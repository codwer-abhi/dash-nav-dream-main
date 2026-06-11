import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import {AuthProvider} from "./components/authcontext.jsx";
import { Toaster } from "react-hot-toast";
createRoot(document.getElementById("root")!).render(
  <AuthProvider>
<App />
<Toaster position="top-right" reverseOrder={false} />
</AuthProvider>
);
