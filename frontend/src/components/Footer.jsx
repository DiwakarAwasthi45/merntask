
import {
  MessageCircle,
  Github,
  Linkedin,
  Heart,
} from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white px-5 py-4">
      <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-3 sm:flex-row">

        {/* Brand */}
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <MessageCircle size={18} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-800">
               Chat
            </h3>
            <p className="text-xs text-slate-500">
              Real-time messaging application
            </p>
          </div>
        </div>

        {/* Copyright */}
        <p className="flex items-center gap-1 text-center text-xs text-slate-500">
          © {currentYear}  Chat. Made with
          <Heart size={13} className="fill-red-500 text-red-500" />
          using React & Node.js.
        </p>

        {/* Social Links */}
        <div className="flex items-center gap-4">
          <a
            href="https://github.com/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="text-slate-500 transition hover:text-blue-600"
          >
            <Github size={19} />
          </a>

          <a
            href="https://linkedin.com/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="text-slate-500 transition hover:text-blue-600"
          >
            <Linkedin size={19} />
          </a>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
