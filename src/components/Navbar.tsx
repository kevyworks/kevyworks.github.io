import { MouseEvent, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { site } from "../data/site";
import portfolio from "../data/portfolio.json";
import { useLocation, useNavigate } from "react-router-dom";

const links = [
  ["Work", "#work"],
  ["Products", "#products"],
  ["Experience", "#experience"],
  ["Feeds", "#feeds"],
  ["About", "#about"],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const navigateHandler = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target: HTMLAnchorElement = e.target as HTMLAnchorElement;
    const newUrl = window.location.pathname + (target?.getAttribute('href') ?? '');
    location.replace(newUrl);
    setOpen(false)
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="pt-4 container-x">
        <nav className="flex items-center justify-between px-4 py-3 shadow-2xl glass rounded-2xl shadow-black/20">
          <a href="" className="flex items-center gap-3" onClick={navigateHandler}>
	          <img alt="kevyworks logo" src="assets/logo.png" className="grid object-contain w-8 h-8 p-1 bg-white rounded-full place-items-center" />
            <span className="text-sm font-semibold sg">
              <span className="hidden sm:block">{site.Author}</span><span className="block sm:hidden">{site.AuthorAlt}</span>
            </span>
          </a>

          <div className="items-center hidden gap-7 md:flex md:scrollbar-none">
            {links.map(([label, href]) => (
              <a key={href} href={href} className="text-sm transition text-zinc-400 hover:text-white" onClick={navigateHandler}>
                {label}
              </a>
            ))}
            <a href="#contact-form" className="btn-ghost py-2.5" onClick={navigateHandler}>
              Let’s talk<ArrowUpRight size={15} />
            </a>
          </div>

          <button
            aria-label="Toggle menu"
            className="p-2 border rounded-xl border-white/10 md:hidden"
            onClick={() => setOpen(v => !v)}
          >
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </nav>

        {open && (
          <div className="p-3 mt-2 glass rounded-2xl md:hidden">
            {links.map(([label, href]) => (
              <a key={href} href={href} onClick={navigateHandler}
                className="block px-4 py-3 text-sm rounded-xl text-zinc-300 hover:bg-white/5 hover:text-white">
                {label}
              </a>
            ))}
            <a href="#contact-form" className="w-full mt-2 btn-primary" onClick={navigateHandler}>Let’s talk</a>
          </div>
        )}
      </div>
    </header>
  );
}
