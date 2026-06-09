function Matrix({ villes, matrice }) {
  return (
    <>
      <div className="px-1 py-2 overflow-x-auto overflow-y-auto max-h-1/3 border-t-gray-100 border-t-2">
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
                          readOnly
                        //   onChange={(e) => handleChange(i, j, e.target.value)}
                          placeholder="_"
                          className={`w-14 h-10 text-center text-sm rounded-md border transition-all outline-none
                              focus:ring-2 focus:ring-blue-400 focus:border-blue-400 border-gray-200 bg-white hover:border-blue-300 text-gray-800`}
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
    </>
  );
}

export default Matrix
