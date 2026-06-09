import { useEffect, useState, useRef, useReducer } from "react";
import { ReactFlow, Background, Controls } from "@xyflow/react";
// import "@xyflow/react/dist/style.css";
import Colonne_1 from "./Components/Colonne_1.0";
import Colonne2 from "./Components/Colonne2";
import Colonne3 from "./Components/Colonne3";
import { solveTSP } from "./Little/solve";

function App() {
  const [treeNodes, setTreeNodes] = useState([])
  const [treeEdges, setTreeEdges] = useState([])
  const [resultat, setResultat] = useState({})

  function resoudre(matrix, villes){
    solveTSP(matrix, villes, setTreeNodes, setTreeEdges, setResultat)
  }
  return (
    <>
        <div className={"h-full w-full absolute gap-2 grid grid-cols-3"}>
        {/* <div className={"absolute right-0 left-0 bottom-0 h-full flex justify-between bg-amber-600"}> */}
            <div className="">
                <Colonne_1 onSolve={resoudre} villes={resultat?.villes} matrix={resultat?.matrix} />
            </div>
            <div className="p-4">
              <Colonne2 nodes={treeNodes} edges={treeEdges}/>
            </div>
            <div className="p-4">
              <Colonne3 villes={resultat?.villes} matrix={resultat?.matrix} paths={resultat?.node?.path}/>
            </div>
        </div>
    </>
  );
}

export default App;
