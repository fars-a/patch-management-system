import { useNavigate } from "react-router-dom";

function Layout({ children }) {

  const navigate = useNavigate();

  return (

    <div className="h-screen bg-[#f4f7f9] flex overflow-hidden">

      {/* Sidebar */}
      <div className="w-72 bg-[#051535] text-white p-6 shadow-2xl fixed left-0 top-0 h-screen">

        {/* Logo */}
        <div className="mb-12">

          <h1 className="text-3xl font-bold text-[#78BE20]">
            PatchManager
          </h1>

          <p className="text-sm text-gray-200 mt-2">
            Enterprise Patch System
          </p>

        </div>

        {/* Menu */}
        <ul className="space-y-3">

          <li
            onClick={() => navigate("/")}
            className="
              px-5 py-5 rounded-2xl
              text-white
              font-semibold
              cursor-pointer
              transition-all duration-200
              hover:bg-[#78BE20]
              hover:text-[#051535]
            "
          >
            Dashboard
          </li>

          <li
            onClick={() => navigate("/clients")}
            className="
              px-5 py-5 rounded-2xl
              text-white
              font-semibold
              cursor-pointer
              transition-all duration-200
              hover:bg-[#78BE20]
              hover:text-[#051535]
            "
          >
            Clients
          </li>

          <li
            onClick={() => navigate("/repository")}
            className="
              px-5 py-5 rounded-2xl
              text-white
              font-semibold
              cursor-pointer
              transition-all duration-200
              hover:bg-[#78BE20]
              hover:text-[#051535]
            "
          >
            Patch Repository
          </li>

          <li
            onClick={() => navigate("/logs")}
            className="
              px-5 py-5 rounded-2xl
              text-white
              font-semibold
              cursor-pointer
              transition-all duration-200
              hover:bg-[#78BE20]
              hover:text-[#051535]
            "
          >
            Patch Logs
          </li>

        </ul>

      </div>

      {/* Main Content */}
      <div className="flex-1 ml-72 p-8 overflow-y-auto h-screen">

        {children}

      </div>

    </div>
  );
}

export default Layout;