import "./App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Home } from "./components/Home";
import { DesignSystem } from "./components/DesignSystem";
import { About } from "./components/About";
import { WorkPostPage } from "./components/WorkPostPage";
import { NotFound } from "./components/NotFound";
import { Footer } from "./components/Footer";
import { ViraCochaPage } from "./components/viracocha/ViraCochaPage";

function AppContent() {
  const location = useLocation();
  const isAbout = location.pathname === "/about";
  const isFullBleed =
    location.pathname === "/" ||
    location.pathname === "/vira" ||
    location.pathname.startsWith("/vira/");

  return (
    <>
      <div className={isFullBleed ? "" : "container"}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/work/:postId" element={<WorkPostPage />} />
          <Route path="/design" element={<DesignSystem />} />
          <Route path="/vira" element={<ViraCochaPage />} />
          <Route path="/vira/*" element={<ViraCochaPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      {isAbout && <Footer />}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
