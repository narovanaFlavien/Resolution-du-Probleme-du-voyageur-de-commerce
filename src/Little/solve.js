class Node {
  constructor(id, matrix, bound, path, level, position = {}) {
    this.id = id;
    this.matrix = matrix;
    this.bound = bound;
    this.path = path; // arcs choisis
    this.level = level;
    this.position = position;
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
  let newMatrix = node.matrix.map((ligne) => [...ligne]);
  let n = newMatrix.length;

  // supprimer ligne i
  for (let k = 0; k < n; k++) newMatrix[i][k] = Infinity;

  // supprimer colonne j
  for (let k = 0; k < n; k++) newMatrix[k][j] = Infinity;

  let path = [[i, j], ...node.path];
  let debut = i;
  let fin = j;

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
      y: node.position.y + stepXY,
    }
  );
}

function excludeEdge(node, i, j, penalty, stepXY, villes) {
  let newMatrix = node.matrix.map((ligne) => [...ligne]);
  newMatrix[i][j] = Infinity;
  let cost = reduceMatrix(newMatrix);

  return new Node(
    `${villes[i]}${villes[j]}_n`,
    newMatrix,
    node.bound + penalty,
    node.path,
    node.level,
    {
      x: node.position.x - stepXY,
      y: node.position.y + stepXY,
    }
  );
}

export function solveTSP(matrix, villes) {
  let steps = [];
  let currentNodes = [];
  let currentEdges = [];

  let rootMatrix = matrix.map((row) => [...row]);
  let rootBound = reduceMatrix(rootMatrix);
  let stepXY = 120;

  let root = new Node("Root", rootMatrix, rootBound, [], 0, { x: 0, y: 0 });

  currentNodes.push({
    id: root.id,
    position: root.position,
    data: { label: "Racine", bound: rootBound },
    type: "tree",
  });

  steps.push({
    description: `Initialisation : Réduction de la matrice initiale. Borne inférieure globale : ${rootBound}.`,
    matrix: rootMatrix.map((row) => [...row]),
    nodes: [...currentNodes],
    edges: [...currentEdges],
    paths: [],
    selectedZero: null,
    isFinal: false,
  });

  let queue = [root];

  while (queue.length > 0) {
    queue.sort((a, b) => a.bound - b.bound);
    let node = queue.shift();

    if (node.level === matrix.length) {
      steps.push({
        description: `Solution optimale trouvée ! Tour complet validé avec un coût total de ${node.bound}.`,
        matrix: node.matrix.map((row) => [...row]),
        nodes: [...currentNodes],
        edges: [...currentEdges],
        paths: [...node.path],
        selectedZero: null,
        isFinal: true,
      });
      return steps;
    }

    let selectedZero = selectBestZero(node.matrix);
    if (!selectedZero) continue;

    let { i, j, penalty } = selectedZero;

    // Enregistrer l'étape de sélection du meilleur zéro avant branchement
    steps.push({
      description: `Recherche du maximum minimorum : Sélection de la case (${villes[i]}, ${villes[j]}) ayant le regret maximal (${penalty}).`,
      matrix: node.matrix.map((row) => [...row]),
      nodes: [...currentNodes],
      edges: [...currentEdges],
      paths: [...node.path],
      selectedZero: { i, j },
      isFinal: false,
    });

    let excludeNode = excludeEdge(node, i, j, penalty, stepXY, villes);
    let includeNode = includeEdge(node, i, j, stepXY, villes);

    currentNodes.push(
      {
        id: excludeNode.id,
        position: excludeNode.position,
        data: { label: `${villes[i]}${villes[j]}`, bound: excludeNode.bound, type: "excluded" },
        type: "tree",
      },
      {
        id: includeNode.id,
        position: includeNode.position,
        data: { label: includeNode.id, bound: includeNode.bound, type: "included" },
        type: "tree",
      }
    );

    currentEdges.push(
      { id: `${node.id}-${excludeNode.id}`, source: node.id, target: excludeNode.id },
      { id: `${node.id}-${includeNode.id}`, source: node.id, target: includeNode.id }
    );

    // Enregistrer l'étape après création des branches
    steps.push({
      description: `Branchement sur l'arc ${villes[i]}-${villes[j]} : Branche incluse (borne ${includeNode.bound}) et branche exclue (borne ${excludeNode.bound}).`,
      matrix: node.matrix.map((row) => [...row]),
      nodes: [...currentNodes],
      edges: [...currentEdges],
      paths: [...node.path],
      selectedZero: null,
      isFinal: false,
    });
    if(includeNode.bound <= excludeNode.bound){
      steps.push({
      description: `Supression de la ligne ${villes[i]} et de la colonne ${villes[j]}`,
      matrix: includeNode.matrix.map((row) => [...row]),
      nodes: [...currentNodes],
      edges: [...currentEdges],
      paths: [...node.path],
      selectedZero: null,
      isFinal: false,
    });
    } else {
      steps.push({
      description: `Blockage de l'arc (${villes[i]} ${villes[j]})`,
      matrix: excludeNode.matrix.map((row) => [...row]),
      nodes: [...currentNodes],
      edges: [...currentEdges],
      paths: [...node.path],
      selectedZero: null,
      isFinal: false,
    });
    }
    queue = []
    queue.push(includeNode);
    queue.push(excludeNode);
    
  }

  return steps;
}