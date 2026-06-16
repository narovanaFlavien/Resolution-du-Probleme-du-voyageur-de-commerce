const ville = ['A', 'B', 'C', 'D', 'E', 'F']
const aray = [
    [1, 0],
    [0, 2],
    [2, 5],
    [3, 1],
    [4, 3],
    [5, 4]
]
const order = [...aray[0]]
let actuel = aray.find((val)=>val[0]===order[order.length-1])
for(let i= 1; i<aray.length; i++) {
    order.push(actuel[1])
    actuel = aray.find((val)=>val[0]===order[order.length-1])
}

console.log(order)