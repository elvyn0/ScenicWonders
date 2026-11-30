import { Link } from "react-router-dom";
import { HelpCircle, Mail, Phone } from "lucide-react";
import assets from "../../assets/assets";
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from "react-icons/fa";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-gray-200/80 text-sm text-gray-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5 no-underline">
              <img
                src={assets.sw_logo}
                alt="Scenic Wonders"
                className="size-9 rounded-xl object-cover shadow-sm ring-1 ring-gray-200/70"
              />
              <span className="font-bold text-base text-gray-900 tracking-tight">Scenic Wonders</span>
            </Link>
            <p className="text-xs sm:text-sm text-gray-500 leading-relaxed mb-0 max-w-xs">
              Explore breathtaking destinations, share travel stories, and book curated stays around the world.
            </p>
          </div>

          {/* Company */}
          <div>
            <p className="font-semibold text-gray-900 text-sm uppercase tracking-wider mb-3">Company</p>
            <ul className="flex flex-col gap-2 p-0 m-0 list-none">
              <li>
                <Link to="/about" className="text-gray-500 hover:text-gray-900 transition no-underline">
                  About
                </Link>
              </li>
              <li>
                <Link to="/explore" className="text-gray-500 hover:text-gray-900 transition no-underline">
                  Explore
                </Link>
              </li>
              <li>
                <Link to="/stories" className="text-gray-500 hover:text-gray-900 transition no-underline">
                  Stories
                </Link>
              </li>
              <li className="text-gray-500">Privacy policy</li>
              <li className="text-gray-500">Security</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className="font-semibold text-gray-900 text-sm uppercase tracking-wider mb-3">Contact Us</p>
            <ul className="flex flex-col gap-2.5 p-0 m-0 list-none">
              <li className="flex items-center gap-2 text-gray-500">
                <HelpCircle className="w-4 h-4 text-gray-400 shrink-0" />
                <span>Help / FAQ</span>
              </li>
              <li className="flex items-center gap-2 text-gray-500">
                <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                <a
                  href="mailto:scenicwonders@gmail.com"
                  className="text-gray-500 hover:text-gray-900 transition no-underline"
                >
                  scenicwonders@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2 text-gray-500">
                <Phone className="w-4 h-4 text-gray-400 shrink-0" />
                <span>+1-400-020-5287</span>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <p className="font-semibold text-gray-900 text-sm uppercase tracking-wider mb-3">Follow Us</p>
            <div className="flex items-center gap-2.5">
              <a
                href="#facebook"
                aria-label="Facebook"
                className="w-9 h-9 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-900 hover:text-white flex items-center justify-center transition"
              >
                <FaFacebook size={16} />
              </a>
              <a
                href="#twitter"
                aria-label="Twitter"
                className="w-9 h-9 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-900 hover:text-white flex items-center justify-center transition"
              >
                <FaTwitter size={16} />
              </a>
              <a
                href="#instagram"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-900 hover:text-white flex items-center justify-center transition"
              >
                <FaInstagram size={16} />
              </a>
              <a
                href="#linkedin"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-900 hover:text-white flex items-center justify-center transition"
              >
                <FaLinkedin size={16} />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-gray-100 bg-gray-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-20 md:pb-4 text-center text-xs text-gray-500">
          <p className="mb-0">Copyright &copy; {year} scenicwonders.dev — All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
