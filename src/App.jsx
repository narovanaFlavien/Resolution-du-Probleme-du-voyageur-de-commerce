import { useState, useEffect, useRef } from "react";
import Colonne_1 from "./Components/Colonne_1.0";
import Colonne2 from "./Components/Colonne2";
import Colonne3 from "./Components/Colonne3";
import { solveTSP } from "./Little/solve";

function App() {
  const [steps, setSteps] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [villesInitiales, setVillesInitiales] = useState([]);
  const [rootMatrix, setRootMatrix] = useState([]);
  const playInterval = useRef(null);

  function resoudre(matrix, villes) {
    setVillesInitiales(villes);
    const resultSteps = solveTSP(matrix, villes);
    setSteps(resultSteps);
    setCurrentStep(0);
    setIsPlaying(false);
  }

  useEffect(() => {
    if (isPlaying) {
      playInterval.current = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1500);
    } else {
      clearInterval(playInterval.current);
    }
    return () => clearInterval(playInterval.current);
  }, [isPlaying, steps.length]);

  const etapeSuivante = () => {
    if (currentStep < steps.length - 1) setCurrentStep((prev) => prev + 1);
  };

  const etapePrecedente = () => {
    if (currentStep > 0) setCurrentStep((prev) => prev - 1);
  };

  const stepData = steps[currentStep] || {
    matrix: [],
    nodes: [],
    edges: [],
    paths: [],
    description: "En attente du lancement de l'algorithme...",
    selectedZero: null,
    isFinal: false,
  };
  // if(stepData.paths.length){
  //   const order = [...stepData.paths[0]]
  //   let actuel = stepData.paths.find((val)=>val[0]===order[order.length-1])
  //   for(let i= 1; i<stepData.paths.length; i++) {
  //       order.push(actuel[1])
  //       actuel = stepData.paths.find((val)=>val[0]===order[order.length-1])
  //   }
  // }
  

  return (
    <div className="w-full min-h-screen gap-4 grid grid-cols-1 lg:grid-cols-3 p-4 bg-gray-50 overflow-y-auto">
      {/* Panneau principal de contrôle */}
      <div className="h-150 lg:h-full">
        <Colonne_1
          onSolve={resoudre}
          villes={villesInitiales}
          matrix={stepData.matrix}
          currentStep={currentStep}
          totalSteps={steps.length}
          etapeSuivante={etapeSuivante}
          etapePrecedente={etapePrecedente}
          isPlaying={isPlaying}
          setIsPlaying={setIsPlaying}
          description={stepData.description}
          setRootMatrix={setRootMatrix}
          selectedZero={stepData.selectedZero}
          isFinal={stepData.isFinal}
          paths={stepData.paths}
          initialMatrix={rootMatrix}
        />
      </div>

      {/* Arborescence de Little */}
      <div className="bg-white rounded-xl shadow-md p-4 h-125 lg:h-full min-h-100 relative">
        <h3 className="text-sm font-bold text-gray-500 mb-2 uppercase tracking-wide absolute z-10 top-6 left-8 bg-gray-50">
          Arborescence de recherche
        </h3>
        <Colonne2 nodes={stepData.nodes} edges={stepData.edges} />
      </div>

      {/* Graphe géométrique du circuit */}
      <div className="bg-white rounded-xl shadow-md p-4 h-125 lg:h-full min-h-100 relative">
        <h3 className="text-sm font-bold text-gray-500 mb-2 uppercase tracking-wide absolute z-10 top-6 left-8 bg-gray-50">
          Tour optimal associé
        </h3>
        <div className="relative h-2/3 w-full">
          <Colonne3
            villes={villesInitiales}
            matrix={rootMatrix}
            paths={stepData.paths}
          />
          {stepData.paths.join('--')}
        </div>
        <div className="relative h-1/3 pb-3">
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg shadow-sm h-full">
            <span className="text-md font-bold uppercase text-blue-600 block mb-1">
              Description de l'étape :
            </span>
            <p className="text-md text-gray-700 leading-relaxed">
              {stepData.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
