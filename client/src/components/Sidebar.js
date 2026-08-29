import { Link, useNavigate } from "react-router-dom";

function Sidebar() {
  return (
    <div className="w-64 h-screen bg-[#F85506] text-white p-5 flex flex-col justify-between">
      <div>
        <h1 className="text-2xl font-bold mb-6">Profit Calculator</h1>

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
    </div>
  );
}

export default Sidebar;