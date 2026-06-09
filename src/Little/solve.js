class Node {
  constructor(id, matrix, bound, path, level, position = {}) {
    this.id = id;
    this.matrix = matrix;
    this.bound = bound;
    this.path = path; // arcs choisis
    this.level = level;
    this.position = position
  }
}

function reduceMatrix(matrix) {
  let n = matrix.length;
  let reductionCost = 0;

  // Réduction des lignes
  for (let i = 0; i < n; i++) {
    let min = Math.min(...matrix[i]);
    if (min !== Infinity && min > 0) {
      reductionCost += min;
      for (let j = 0; j < n; j++) {
        if (matrix[i][j] !== Infinity) matrix[i][j] -= min;
      }
    }
  }

  // Réduction des colonnes
  for (let j = 0; j < n; j++) {
    let col = matrix.map((row) => row[j]);
    let min = Math.min(...col);
    if (min !== Infinity && min > 0) {
      reductionCost += min;
      for (let i = 0; i < n; i++) {
        if (matrix[i][j] !== Infinity) matrix[i][j] -= min;
      }
    }
  }

  return reductionCost;
}

function calculatePenalty(matrix, row, col) {
  let n = matrix.length;

  let rowValues = matrix[row].filter((_, j) => j !== col);
  let colValues = matrix.map((r, i) => r[col]).filter((_, i) => i !== row);

  let rowMin = Math.min(...rowValues);
  let colMin = Math.min(...colValues);

  return rowMin + colMin;
}

function selectBestZero(matrix) {
  let n = matrix.length;
  let maxPenalty = -1;
  let selected = null;

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (matrix[i][j] === 0) {
        let penalty = calculatePenalty(matrix, i, j);
        if (penalty > maxPenalty) {
          maxPenalty = penalty;
          selected = { i, j, penalty };
        }
      }
    }
  }

  return selected;
}

function includeEdge(node, i, j, stepXY, villes) {
  //   let newMatrix = JSON.parse(JSON.stringify(node.matrix));
  //   let newMatrix = node.matrix;
  let newMatrix = node.matrix.map((ligne) => ligne.map((valeur) => valeur));
  //node.matrix.map((ligne)=>[...ligne])
  let n = newMatrix.length;

  // supprimer ligne i
  for (let k = 0; k < n; k++) newMatrix[i][k] = Infinity;

  // supprimer colonne j
  for (let k = 0; k < n; k++) newMatrix[k][j] = Infinity;

  // empêcher sous-tour
  //   newMatrix[j][i] = Infinity;

  let path = [[i, j], ...node.path];
  let debut = i;
  let fin = j;
  // Interdire l'arc qui fermerait le cycle prématurément
  if (path.length < n - 1) {
    let continuer = true;
    while (continuer) {
      continuer = false;
      for (let [a, b] of path) {
        if (b === debut) {
          debut = a;
          continuer = true;
          break;
        }
      }
    }
    newMatrix[j][debut] = Infinity;
    console.log([j, debut]);

    continuer = true;
    while (continuer) {
      continuer = false;
      for (let [a, b] of path) {
        if (a === fin) {
          fin = b;
          continuer = true;
          break;
        }
      }
    }
    newMatrix[fin][i] = Infinity;
    console.log([fin, i]);
  }

  let cost = reduceMatrix(newMatrix);

  return new Node(
    `${villes[i]}${villes[j]}`,
    newMatrix,
    node.bound + cost,
    [...node.path, [i, j]],
    node.level + 1,
    {
      x: node.position.x + stepXY,
      y: node.position.y + stepXY
    }
  );
}

function excludeEdge(node, i, j, penalty, stepXY, villes) {
  //   let newMatrix = JSON.parse(JSON.stringify(node.matrix));
  //   let newMatrix = node.matrix;
  let newMatrix = node.matrix.map((ligne) => ligne.map((valeur) => valeur));

  newMatrix[i][j] = Infinity;

  let cost = reduceMatrix(newMatrix);

  return new Node(`${villes[i]}${villes[j]}_n`, newMatrix, node.bound + penalty, node.path, node.level, {
    x: node.position.x - stepXY,
    y: node.position.y + stepXY
  });
}

export async function solveTSP(
  matrix,
  villes,
  setTreeNodes,
  setTreeEdges,
  setResultat,
) {
  //   let rootMatrix = JSON.parse(JSON.stringify(matrix));
  let rootMatrix = matrix.map((row) => [...row]);
  let rootBound = reduceMatrix(rootMatrix);
  let stepXY = 100 //Utile pour calculer la position des noeuds au niveau de l'arbre(tree)

  let root = new Node('Root', rootMatrix, rootBound, [], 0, {x:0,y:0});

  // console.log(matrix,
  // villes,
  // setTreeNodes,
  // setTreeEdges,
  // setResultat,)

  setTreeNodes([
    {
      id: root.id,
      position: root.position,
      data: { label: "Root", bound: rootBound },
      type: "tree",
    },
  ]);
  setTreeEdges([])

  let queue = [root];

  while (queue.length > 0) {
    // queue.sort((a, b) => b.level - a.level);
    queue.sort((a, b) => a.bound - b.bound);

    let node = queue.shift();

    if (node.level === matrix.length) {
      setResultat({node, matrix, villes});
      return ;
    }

    //le meilleur nom pour cette fonction est "selectArcCritique"
    let { i, j, penalty } = selectBestZero(node.matrix);

    let excludeNode = excludeEdge(node, i, j, penalty, stepXY, villes);
    let includeNode = includeEdge(node, i, j, stepXY, villes);

    setTreeNodes((prev) => [
      ...prev,
      {
        id: excludeNode.id,
        position: excludeNode.position,
        data: { label: `${villes[i]}${villes[j]}`, bound: excludeNode.bound, type:'excluded' },
        type: "tree",
      },
      {
        id: includeNode.id,
        position: includeNode.position,
        data: { label: includeNode.id, bound: includeNode.bound, type:'included' },
        type: "tree",
      },
    ]);
    setTreeEdges((prev)=>[
      ...prev,
      {
        id:`${node.id}-${excludeNode.id}`,
        source: node.id,
        target: excludeNode.id
      },
      {
        id:`${node.id}-${includeNode.id}`,
        source: node.id,
        target: includeNode.id
      },
    ])
    // let startTime = performance.now()
    // while(performance.now()-startTime < 100){

    // }

    queue = [];
    queue.push(excludeNode);
    queue.push(includeNode);
  }
}

// let matriceValeur = [
//   [Infinity, 6, 7, 3, 1, 3],
//   [7, Infinity, 8, 2, 9, 7],
//   [5, 10, Infinity, 10, 1, 7],
//   [8, 6, 5, Infinity, 5, 1],
//   [7, 7, 6, 7, Infinity, 4],
//   [9, 8, 8, 5, 3, Infinity],
// ];

// const solution = solveTSP(matriceValeur);
// console.log(solution);
