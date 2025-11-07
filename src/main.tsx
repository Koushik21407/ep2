import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { createContext, useContext } from 'react';

const CoreContext = createContext(undefined);
export const CoreProvider = CoreContext.Provider;
export const useCore = () => useContext(CoreContext);

createRoot(document.getElementById("root")!).render(<App />);
