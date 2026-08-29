import { Link, useNavigate } from "react-router-dom";

function Sidebar() {
  const navigate = useNavigate();
  const adminUser = localStorage.getItem("admin_user") || "Admin";

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");
    navigate("/login");
  };

  return (
    <div className="w-64 h-screen bg-[#F85506] text-white p-5 flex flex-col justify-between">
      <div>
        <h1 className="text-2xl font-bold mb-2">Profit Calculator</h1>
        <p className="text-sm text-white/80 mb-8">Logged in as: {adminUser}</p>

        <ul className="space-y-4">
         

          <li>
            <Link className="font-bold hover:text-white/70" to="/products">
              Products
            </Link>
          </li>

         

          <li>
            <Link className="font-bold hover:text-white/70" to="/purchases">
              Purchases
            </Link>
          </li>

          

          <li>
            <Link className="font-bold hover:text-white/70" to="/stock-adjustments">
              Stock Adjustments
            </Link>
          </li>

          <li>
            <Link className="font-bold hover:text-white/70" to="/finance">
              Finance
            </Link>
          </li>
        </ul>
      </div>

      <button
        onClick={handleLogout}
        className="w-full bg-white text-[#F85506] font-bold py-3 rounded-lg mt-8"
      >
        Logout
      </button>
    </div>
  );
}

export default Sidebar;