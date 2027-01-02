import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Work from "./components/Work";
import Products from "./components/Products";
import Experience from "./components/Experience";
import About from "./components/About";
import Footer from "./components/Footer";
import Feeds from "./components/Feeds";
import { BrowserRouter } from "react-router-dom";
import SearchInPage from "./components/SearchInPage";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main>
        <Hero />
        <Work />
        <Products />
        <Experience />
        <Feeds />
        <About />
      </main>
      <Footer />
      <SearchInPage />
    </BrowserRouter>
  );
}