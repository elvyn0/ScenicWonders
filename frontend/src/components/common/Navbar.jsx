import { Telescope, Bot, NotebookPen, Hotel, BadgeInfo } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import AiBot from "./Ai/AiBot";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";
import { useState } from "react";
import { toast } from "react-hot-toast";

function NavBar() {
  // function   for  Ai chat bot //
  const { api } = useContext(AppContext);
  const [aiOpen, setAiOpen] = useState(false);
  const [message, setMessage] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Sending message function
  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", text: input };

    setMessage((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      setLoading(true);
      setError(null);

      const response = await api.post("/api/ai/chat", { message: input });
      if (response.data.success) {
        const botMessage = { role: "bot", text: response.data.reply };
        setMessage((prev) => [...prev, botMessage]);
        setError(null);
      } else {
        toast.error(response.data.message);
        setError("Failed to load data");
      }
    } catch (error) {
      console.error(error);
      setMessage((prev) => [...prev, { role: "bot", text: "Something went wrong" }]);
      toast.error(error.response?.data?.message);
      setError("Server not responding...");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-white py-6 sm:py-8 px-4">
      <nav className="max-w-4xl mx-auto">
        <ul className="grid grid-cols-3 sm:grid-cols-5 gap-3 sm:gap-4 p-0 m-0 list-none">
          {/* Explore */}
          <li>
            <NavLink
              to="/explore"
              className="group flex flex-col items-center justify-center gap-2 p-3.5 sm:p-4 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-red-100 hover:-translate-y-0.5 transition-all duration-200 no-underline"
            >
              <span className="w-11 h-11 rounded-xl bg-red-50 text-red-600 group-hover:bg-red-600 group-hover:text-white flex items-center justify-center transition-colors duration-200">
                <Telescope className="size-5" />
              </span>
              <span className="text-xs sm:text-sm font-semibold text-gray-800">Explore</span>
            </NavLink>
          </li>

          {/* Stories */}
          <li>
            <NavLink
              to="/stories"
              className="group flex flex-col items-center justify-center gap-2 p-3.5 sm:p-4 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-red-100 hover:-translate-y-0.5 transition-all duration-200 no-underline"
            >
              <span className="w-11 h-11 rounded-xl bg-red-50 text-red-600 group-hover:bg-red-600 group-hover:text-white flex items-center justify-center transition-colors duration-200">
                <NotebookPen className="size-5" />
              </span>
              <span className="text-xs sm:text-sm font-semibold text-gray-800">Stories</span>
            </NavLink>
          </li>

          {/* Hotels */}
          <li>
            <Link
              to="/hotels-bookings"
              target="_blank"
              className="group flex flex-col items-center justify-center gap-2 p-3.5 sm:p-4 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-red-100 hover:-translate-y-0.5 transition-all duration-200 no-underline"
            >
              <span className="w-11 h-11 rounded-xl bg-red-50 text-red-600 group-hover:bg-red-600 group-hover:text-white flex items-center justify-center transition-colors duration-200">
                <Hotel className="size-5" />
              </span>
              <span className="text-xs sm:text-sm font-semibold text-gray-800">Hotels</span>
            </Link>
          </li>

          {/* AI */}
          <li>
            <button
              type="button"
              onClick={() => setAiOpen(true)}
              className="w-full group flex flex-col items-center justify-center gap-2 p-3.5 sm:p-4 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-100 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
            >
              <span className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center transition-colors duration-200">
                <Bot className="size-5" />
              </span>
              <span className="text-xs sm:text-sm font-semibold text-gray-800">AI Guide</span>
            </button>
          </li>

          {/* About */}
          <li className="col-span-2 sm:col-span-1">
            <NavLink
              to="/about"
              className="group flex flex-col items-center justify-center gap-2 p-3.5 sm:p-4 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-red-100 hover:-translate-y-0.5 transition-all duration-200 no-underline"
            >
              <span className="w-11 h-11 rounded-xl bg-red-50 text-red-600 group-hover:bg-red-600 group-hover:text-white flex items-center justify-center transition-colors duration-200">
                <BadgeInfo className="size-5" />
              </span>
              <span className="text-xs sm:text-sm font-semibold text-gray-800">About</span>
            </NavLink>
          </li>
        </ul>
      </nav>

      <AiBot
        aiOpen={aiOpen}
        setAiOpen={setAiOpen}
        sendMessage={sendMessage}
        input={input}
        setInput={setInput}
        message={message}
        loading={loading}
        error={error}
      />
    </section>
  );
}

export default NavBar;
