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
  const playInterval = useRef(null);

  // Fonction de lancement de la résolution
  function resoudre(matrix, villes) {
    setVillesInitiales(villes);
    const resultSteps = solveTSP(matrix, villes);
    setSteps(resultSteps);
    setCurrentStep(0);
    setIsPlaying(false);
  }

  // Effet pour gérer la lecture automatique (Play / Pause)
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
      }, 1500); // Vitesse de lecture (1.5 seconde par étape)
    } else {
      clearInterval(playInterval.current);
    }

    return () => clearInterval(playInterval.current);
  }, [isPlaying, steps.length]);

  // Fonctions de contrôle de navigation
  const etapeSuivante = () => {
    if (currentStep < steps.length - 1) setCurrentStep((prev) => prev + 1);
  };

  const etapePrecedente = () => {
    if (currentStep > 0) setCurrentStep((prev) => prev - 1);
  };

  // Données de l'étape actuellement sélectionnée
  const stepData = steps[currentStep] || {
    matrix: [],
    nodes: [],
    edges: [],
    paths: [],
    description: "En attente du lancement de l'algorithme..."
  };

  return (
    <div className="h-full w-full absolute gap-2 grid grid-cols-3">
      <div>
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
        />
      </div>
      <div className="p-4">
        <Colonne2 nodes={stepData.nodes} edges={stepData.edges} />
      </div>
      <div className="p-4">
        <Colonne3 villes={villesInitiales} matrix={stepData.matrix} paths={stepData.paths} />
      </div>
    </div>
  );
}

export default App;