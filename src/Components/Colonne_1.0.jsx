import Input from "./Formulaire/Input";
import Boutton from "./Formulaire/Boutton";
import { useState } from "react";
import Matrix from "./Matrix";

function getNomVille(index) {
  const lettres = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (index < 26) return lettres[index];
  return lettres[Math.floor(index / 26) - 1] + lettres[index % 26];
}

function initialiserMatrice(n) {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? "" : ""))
  );
}

function Colonne_1({ 
  onSolve, 
  setRootMatrix,
  villes, 
  matrix,
  currentStep,
  totalSteps,
  etapeSuivante,
  etapePrecedente,
  isPlaying,
  setIsPlaying,
  description,
  selectedZero,
  isFinal,
  paths,
  initialMatrix
}) {
  const [nbVille, setNbVille] = useState(2);
  const [afficherModal, setAfficherModal] = useState(false);
  const [matrice, setMatrice] = useState([]);

  function handleNbVille(val) {
    const n = parseInt(val);
    setNbVille(isNaN(n) || n < 0 ? 0 : n);
  }

  function ouvrirModal() {
    if (nbVille >= 2) {
      setAfficherModal(true);
      if(matrice.length === 0 || matrice.length !== nbVille)
      setMatrice(initialiserMatrice(nbVille));
    }
  }

  function fermerModal() {
    setAfficherModal(false);
  }

  function handleCellChange(i, j, val) {
    const nouvelleMatrice = matrice.map((row) => [...row]);
    nouvelleMatrice[i][j] = val === "" ? "" : parseInt(val);
    setMatrice(nouvelleMatrice);
  }

  function validerEtResoudre() {
    const listeVilles = Array.from({ length: nbVille }, (_, i) => getNomVille(i));
    const matriceResolue = matrice.map((row, i) =>
      row.map((val, j) => (i === j ? Infinity : val === "" ? 0 : val))
    );
    
    // Sauvegarder la matrice initiale brute avant modifications
    setRootMatrix(matriceResolue.map(row => [...row]));
    onSolve(matriceResolue, listeVilles);
    fermerModal();
  }

  const casesInvalides = matrice.some((row, i) =>
    row.some((val, j) => i !== j && (val === "" || isNaN(val) || val < 0))
  );

  return (
    <div className="flex flex-col h-full bg-white p-4 lg:p-6 shadow-md rounded-xl overflow-y-auto">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Résolution du PVC (Little)</h2>
        <div className="flex flex-wrap gap-4 items-end">
          <Input 
            label="Nombre de villes" 
            type="number" 
            value={nbVille} 
            onChange={handleNbVille} 
            className="w-full sm:w-auto"
          />
          <Boutton onClick={ouvrirModal} className="w-full sm:w-auto" label={"Définir la matrice"} />
        </div>
      </div>

      {matrix && matrix.length > 0 && (
        <div className="mt-4 flex-1 flex flex-col justify-between">
          <div>
            <h3 className="text-md font-semibold text-gray-700 mb-3">
              {isFinal ? "Matrice Initiale (Solution Optimale)" : "Matrice Réduite Courante"}
            </h3>
            
            <Matrix 
              villes={villes} 
              matrice={matrix} 
              selectedZero={selectedZero}
              isFinal={isFinal}
              paths={paths}
              initialMatrix={initialMatrix}
            />
          </div>

          {/* Lecteur vidéo interactif */}
          {totalSteps > 0 && (
            <div className="bg-white border-t border-gray-200 pt-4 mt-6">
              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-xs text-gray-500 px-1">
                  <span>Étape : {currentStep + 1} / {totalSteps}</span>
                  <span>{Math.round(((currentStep + 1) / totalSteps) * 100)}%</span>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-1.5 mb-2">
                  <div 
                    className="bg-blue-600 h-1.5 rounded-full transition-all duration-300" 
                    style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
                  ></div>
                </div>

                <div className="flex justify-center items-center gap-4">
                  <button
                    onClick={etapePrecedente}
                    disabled={currentStep === 0}
                    className="p-2 rounded-full hover:bg-gray-100 disabled:opacity-40 transition"
                    title="Étape précédente"
                  >
                    <svg className="w-6 h-6 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/>
                    </svg>
                  </button>

                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="p-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-md transition transform active:scale-95"
                    title={isPlaying ? "Pause" : "Lecture automatique"}
                  >
                    {isPlaying ? (
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                      </svg>
                    ) : (
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z"/>
                      </svg>
                    )}
                  </button>

                  <button
                    onClick={etapeSuivante}
                    disabled={currentStep === totalSteps - 1}
                    className="p-2 rounded-full hover:bg-gray-100 disabled:opacity-40 transition"
                    title="Étape suivante"
                  >
                    <svg className="w-6 h-6 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M16.5 12L8 6v12zm3.5-6h2v12h-2z"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal Matrice Saisie */}
      {/* {afficherModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-2xl">
              <h3 className="text-lg font-bold text-gray-800">Remplir la matrice de coûts</h3>
              <button onClick={fermerModal} className="text-gray-400 hover:text-gray-600 transition text-2xl">&times;</button>
            </div>
            
            <div className="p-6 overflow-auto flex-1">
              <table className="border-collapse mx-auto">
                <thead>
                  <tr>
                    <th className="w-12 h-12" />
                    {Array.from({ length: nbVille }).map((_, j) => (
                      <th key={j} className="w-16 h-12 text-center text-sm font-bold text-blue-700 bg-blue-50 border border-white rounded-t-md">{getNomVille(j)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: nbVille }).map((_, i) => (
                    <tr key={i}>
                      <td className="w-12 h-12 text-center text-sm font-bold text-blue-700 bg-blue-50 border border-white rounded-l-md">{getNomVille(i)}</td>
                      {Array.from({ length: nbVille }).map((_, j) => {
                        const estDiag = i === j;
                        const v = matrice[i]?.[j];
                        const celluleInvalide = !estDiag && (v === "" || isNaN(v) || v < 0);
                        return (
                          <td key={j} className="p-1">
                            {estDiag ? (
                              <div className="w-16 h-12 flex items-center justify-center bg-gray-100 text-gray-400 rounded-md select-none font-light">∞</div>
                            ) : (
                              <input
                                type="number"
                                min="0"
                                value={v}
                                onChange={(e) => handleCellChange(i, j, e.target.value)}
                                className={`w-16 h-12 text-center text-sm rounded-md border outline-none transition focus:ring-2 focus:ring-blue-400 ${
                                  celluleInvalide ? "border-red-500 bg-red-50" : "border-gray-200 bg-white"
                                }`}
                              />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50 rounded-b-2xl">
              <Boutton onClick={fermerModal} className="bg-gray-300 hover:bg-gray-400 text-gray-700">Annuler</Boutton>
              <Boutton onClick={validerEtResoudre} disabled={casesInvalides} className="disabled:opacity-50 disabled:cursor-not-allowed">Résoudre</Boutton>
            </div>
          </div>
        </div>
      )} */}
      {afficherModal &&
        <ModalMatriceValeur
          matrice={matrice}
          nbVille={nbVille}
          onSolve={onSolve}
          onClose={fermerModal}
          setMatrice={setMatrice}
          setRootMatrix={setRootMatrix}
        />
      }
    </div>
  );
}

function ModalMatriceValeur({ onClose, nbVille, onSolve, matrice, setMatrice, setRootMatrix }) {
  const n = parseInt(nbVille) || 2;
  const villes = Array.from({ length: n }, (_, i) => getNomVille(i));

  // const [matrice, setMatrice] = useState(() => initialiserMatrice(n));
  const [erreurs, setErreurs] = useState({});

  function handleChange(i, j, val) {
    setMatrice((prev) => {
      const copy = prev.map((row) => [...row]);
      copy[i][j] = val;
      return copy;
    });
    // Effacer l'erreur sur modification
    setErreurs((prev) => {
      const copy = { ...prev };
      delete copy[`${i}-${j}`];
      return copy;
    });
  }

  function valider() {
    const newErreurs = {};
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const val = matrice[i][j];
        if (val === "" || val === null || val === undefined) {
          newErreurs[`${i}-${j}`] = true;
        } else if (isNaN(Number(val)) || Number(val) < 0) {
          newErreurs[`${i}-${j}`] = true;
        }
      }
    }
    return newErreurs;
  }

  function handleSoumettre() {
    const errs = valider();
    if (Object.keys(errs).length > 0) {
      setErreurs(errs);
      return;
    }

    // Construire la matrice numérique (Infinity sur la diagonale)
    const matriceNumerique = matrice.map((row, i) =>
      row.map((val, j) => {
        if (i === j) return Infinity;
        return Number(val);
      }),
    );
    setRootMatrix(matriceNumerique);
    if (onSolve) onSolve(matriceNumerique, villes);
    onClose();
  }

  function remplirExemple() {
    // Exemple du cours (6 villes)
    if (n === 6) {
      setMatrice([
        ["", "6", "7", "3", "1", "3"],
        ["7", "", "8", "2", "9", "7"],
        ["5", "10", "", "10", "1", "7"],
        ["8", "6", "5", "", "5", "1"],
        ["7", "7", "6", "7", "", "4"],
        ["9", "8", "8", "5", "3", ""],
      ]);
      setErreurs({});
    }
  }

  const hasErrors = Object.keys(erreurs).length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-fit max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-xl z-10">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Matrice des distances
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {n} villes — saisissez le coût de chaque arc
               {/* (∞ sur la diagonale) */}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {n === 6 && (
              <button
                onClick={remplirExemple}
                className="text-xs text-blue-600 hover:text-blue-800 border border-blue-200 hover:border-blue-400 rounded-md px-3 py-1.5 transition-colors"
              >
                Exemple du cours
              </button>
            )}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-700 transition-colors p-1 rounded-full hover:bg-gray-100"
              aria-label="Fermer"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Corps — tableau */}
        <div className="px-6 py-5 overflow-x-auto">
          <table className="border-collapse">
            <thead>
              <tr>
                {/* Coin haut-gauche vide */}
                <th className="w-10 h-10" />
                {villes.map((v) => (
                  <th
                    key={v}
                    className="w-16 h-10 border-x border-white text-center text-sm font-bold text-blue-700 bg-blue-50 rounded-t-md px-1"
                  >
                    {v}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {villes.map((villeI, i) => (
                <tr key={villeI} className="border border-white">
                  {/* En-tête de ligne */}
                  <td className="pr-2 text-sm font-bold text-blue-700 bg-blue-50 text-center rounded-l-lg w-10">
                    {villeI}
                  </td>
                  {villes.map((villeJ, j) => {
                    const isDiag = i === j;
                    const hasError = erreurs[`${i}-${j}`];

                    return (
                      <td key={villeJ} className="p-1">
                        {isDiag ? (
                          <div className="w-14 h-10 flex items-center justify-center bg-gray-100 rounded-md text-gray-400 text-lg font-light select-none">
                            ∞
                          </div>
                        ) : (
                          <input
                            type="number"
                            min="0"
                            value={matrice[i][j]}
                            onChange={(e) => handleChange(i, j, e.target.value)}
                            placeholder="_"
                            className={`w-14 h-10 text-center text-sm rounded-md border transition-all outline-none
                              focus:ring-2 focus:ring-blue-400 focus:border-blue-400
                              ${
                                hasError
                                  ? "border-red-400 bg-red-50 text-red-700"
                                  : "border-gray-200 bg-white hover:border-blue-300 text-gray-800"
                              }`}
                          />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>

          {hasErrors && (
            <p className="mt-3 text-xs text-red-500 flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              Certaines cases sont vides ou invalides (valeurs surlignées en
              rouge).
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex justify-end gap-3 rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-200 hover:border-gray-400 rounded-lg transition-colors"
          >
            Annuler
          </button>
          <Boutton label="Résoudre" color="blue" onClick={handleSoumettre} />
        </div>
      </div>
    </div>
  );
}

export default Colonne_1;