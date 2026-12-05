import { Toaster } from "react-hot-toast";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import AddHotel from "./pages/AddHotel";
import HotelsList from "./pages/HotelsList";
import BookingsList from "./pages/BookingsList";
import Headers from "./components/Headers";
import Login from "./components/Login";
import { useState } from "react";
import ErrorPage from "./pages/ErrorPage";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") ? localStorage.getItem("token") : "");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3200,
          style: {
            borderRadius: "12px",
            background: "#0f172a",
            color: "#f8fafc",
            fontSize: "14px",
            padding: "10px 14px",
          },
        }}
      />
      {token === "" ? (
        <Login setToken={setToken} />
      ) : (
        <>
          <Headers setToken={setToken} />
          <main className="flex-1 w-full">
            <Routes>
              <Route path="/" element={<Home token={token} />} />
              <Route path="/addhotel" element={<AddHotel token={token} />} />
              <Route path="/hotelslist" element={<HotelsList />} />
              <Route path="/bookingsList" element={<BookingsList />} />
              <Route path="*" element={<ErrorPage />} />
            </Routes>
          </main>
        </>
      )}
    </div>
  );
}

export default App;
