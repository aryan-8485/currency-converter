import { useState, useEffect } from "react";
import Index from "./pages/index";
import NotFound from "./pages/notfound";
import "./global.css";

function App() {
  const [page, setPage] = useState("index");

  useEffect(() => {
    const path = window.location.pathname;
    if (path === "/") {
      setPage("index");
    } else {
      setPage("notfound");
    }
  }, []);

  return (
    <>
      {page === "index" && <Index />}
      {page === "notfound" && <NotFound />}
    </>
  );
}

export default App;
