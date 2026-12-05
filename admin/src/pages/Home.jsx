import StatusBanner from "../components/StatusBanner";
import Nav from "../components/Nav";

function Home({ token }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      <StatusBanner token={token} />
      <Nav />
    </div>
  );
}

export default Home;
