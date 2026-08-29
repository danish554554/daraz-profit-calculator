import { Line } from "react-chartjs-2"
import {
Chart as ChartJS,
CategoryScale,
LinearScale,
PointElement,
LineElement,
Title,
Tooltip,
Legend
} from "chart.js"

ChartJS.register(
CategoryScale,
LinearScale,
PointElement,
LineElement,
Title,
Tooltip,
Legend
)

function SalesChart({orders}){

const labels = orders.map(o=> new Date(o.date).toLocaleDateString())

const data = {
labels,
datasets:[
{
label:"Sales",
data: orders.map(o=>o.sale_price * o.quantity),
borderColor:"rgb(59,130,246)",
backgroundColor:"rgba(59,130,246,0.3)"
}
]
}

return(
<div className="bg-white p-6 rounded-xl shadow mt-6">
<h2 className="text-xl font-bold mb-4">
Sales Analytics
</h2>

<Line data={data} />
</div>
)

}

export default SalesChart