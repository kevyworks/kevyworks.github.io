import { ArrowUpRight, Github, Linkedin, LinkIcon, ShoppingBag } from "lucide-react";
import type { SVGProps } from "react";

type LinktreeIconProps = SVGProps<SVGSVGElement>;

const LinktreeIcon = (props: LinktreeIconProps) => (
  <svg
    role="img"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    width={24}
    height={24}
    {...props}
  >
    <title>Linktree</title>
    <path
      d="m13.73635 5.85251 4.00467 -4.11665 2.3248 2.3808 -4.20064 4.00466h5.9085v3.30473h-5.9365l4.22865 4.10766 -2.3248 2.3338L12.0005 12.099l-5.74052 5.76852 -2.3248 -2.3248 4.22864 -4.10766h-5.9375V8.12132h5.9085L3.93417 4.11666l2.3248 -2.3808 4.00468 4.11665V0h3.4727zm-3.4727 10.30614h3.4727V24h-3.4727z"
      fill="#ffffff"
      strokeWidth={1}
    />
  </svg>
);


export default function Footer() {
  return (
    <footer className="container-x py-14">
      <div className="rounded-[2rem] border border-white/10 bg-white/[.04] p-7 sm:p-10">
        <p className="eyebrow">Have a project in mind?</p>
        <div className="flex flex-col justify-between gap-8 mt-4 md:flex-row md:items-end">
          <div>
            <h2 className="max-w-2xl text-3xl font-bold tracking-tight sg sm:text-5xl">Let’s turn the next idea into something real.</h2>
            <a href="mailto:kevyworks@gmail.com" className="inline-flex items-center gap-2 mt-5 text-sm font-semibold text-indigo-300">kevyworks@gmail.com <ArrowUpRight size={15} /></a>
          </div>
          <div className="flex gap-2">
            <a aria-label="LinkedIn" className="p-3 btn-ghost" href="https://linkedin.com/in/kevyworks" target="_blank" rel="noreferrer"><Linkedin size={17} /></a>
            <a aria-label="GitHub" className="p-3 btn-ghost" href="https://github.com/kevyworks" target="_blank" rel="noreferrer"><Github size={17} /></a>
            <a aria-label="Store" className="p-3 btn-ghost" href="https://www.teepublic.com/user/kevyworks" target="_blank" rel="noreferrer"><ShoppingBag size={17} /></a>
            <a aria-label="Store" className="p-3 btn-ghost" href="https://linktr.ee/kevyworks" target="_blank" rel="noreferrer"><LinktreeIcon height={17} width={17} /></a>
            <a className="btn-primary text-nowrap hidden md:flex" href="#website" target="_self" rel="noreferrer">Kevyworks <ArrowUpRight size={15} /></a>
          </div>
        </div>
      </div>
      <div className="flex flex-col justify-between gap-3 text-sm pt-7 text-zinc-600 sm:flex-row">
        <span>© {new Date().getFullYear()} Kevinralph Tenorio / Kevyworks</span>
        <span>Built with TypeScript + Tailwind CSS</span>
      </div>
    </footer>
  );
}
