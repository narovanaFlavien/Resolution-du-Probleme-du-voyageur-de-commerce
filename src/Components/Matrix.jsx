function Matrix({ villes, matrice, selectedZero, isFinal, paths = [], initialMatrix = [] }) {
  if (!matrice || matrice.length === 0) return null;

  // Sélection de la matrice cible à afficher
  const matriceAAfficher = isFinal && initialMatrix.length > 0 ? initialMatrix : matrice;

  // Identification des lignes et colonnes valides (qui ne sont pas entièrement composées d'Infinity)
  // Si c'est l'étape finale, on force l'affichage complet de la matrice initiale
  const lignesVisibles = villes.map((_, i) => i).filter(i => 
    isFinal || !matriceAAfficher[i].every(val => val === Infinity)
  );
  
  const colonnesVisibles = villes.map((_, j) => j).filter(j => 
    isFinal || !matriceAAfficher.every(row => row[j] === Infinity)
  );

  return (
    <div className="px-1 py-2 overflow-x-auto w-full border-t-gray-100 border-t-2">
      <table className="border-collapse mx-auto">
        <thead>
          <tr>
            <th className="w-10 h-10" />
            {colonnesVisibles.map((j) => (
              <th
                key={villes[j]}
                className="w-16 h-10 border-x border-white text-center text-sm font-bold text-blue-700 bg-blue-50 rounded-t-md px-1"
              >
                {villes[j]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lignesVisibles.map((i) => (
            <tr key={villes[i]} className="border border-white">
              <td className="pr-2 text-sm font-bold text-blue-700 bg-blue-50 text-center rounded-l-lg w-10">
                {villes[i]}
              </td>
              {colonnesVisibles.map((j) => {
                const isDiag = i === j;
                const valeur = matriceAAfficher[i][j];

                // Vérifications de statut de cellule pour le style
                const estZeroSelectionne = !isFinal && selectedZero && selectedZero.i === i && selectedZero.j === j;
                const estCheminOptimal = isFinal && paths.some(([a, b]) => a === i && b === j);

                let styleCellule = "bg-white text-gray-800 border-gray-200 hover:border-blue-300";
                
                if (isDiag || valeur === Infinity) {
                  styleCellule = "bg-gray-100 text-gray-400 font-light select-none border-transparent";
                } else if (estZeroSelectionne) {
                  styleCellule = "bg-red-500 text-white font-bold border-red-600 animate-pulse ring-2 ring-red-300";
                } else if (estCheminOptimal) {
                  styleCellule = "bg-green-500 text-white font-bold border-green-600 ring-2 ring-green-300";
                }

                return (
                  <td key={villes[j]} className="p-1">
                    <div className={`w-14 h-10 flex items-center justify-center text-center text-sm rounded-md border transition-all duration-200 ${styleCellule}`}>
                      {isDiag || valeur === Infinity ? "∞" : valeur}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Matrix;