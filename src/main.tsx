import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { LoadingProvider } from "./context/LoadingProvider.tsx";
import "./index.css";
import { Analytics } from "@vercel/analytics/react";
import { restoreHomeScroll } from "./utils/returnNav";

const CaseStudyPage = lazy(() => import("./components/CaseStudyPage.tsx"));
const caseSlug = window.location.pathname.match(/^\/projects\/([^/]+)\/?$/)?.[1];

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {caseSlug ? (
      <Suspense fallback={null}>
        <CaseStudyPage slug={caseSlug} />
      </Suspense>
    ) : (
      <LoadingProvider>
        <App />
      </LoadingProvider>
    )}
    <Analytics />
  </StrictMode>
);

if (!caseSlug) restoreHomeScroll();
