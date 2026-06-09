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
      y: node.position.y + stepXY
    }
  );
}

function excludeEdge(node, i, j, penalty, stepXY, villes) {
  let newMatrix = node.matrix.map((ligne) => [...ligne]);

  newMatrix[i][j] = Infinity;

  let cost = reduceMatrix(newMatrix);

  return new Node(`${villes[i]}${villes[j]}_n`, newMatrix, node.bound + penalty, node.path, node.level, {
    x: node.position.x - stepXY,
    y: node.position.y + stepXY
  });
}

// Fonction exportée modifiée pour le pattern de Snapshots (Étapes)
export function solveTSP(matrix, villes) {
  let steps = [];
  let currentNodes = [];
  let currentEdges = [];

  let rootMatrix = matrix.map((row) => [...row]);
  let rootBound = reduceMatrix(rootMatrix);
  let stepXY = 100; // Utile pour calculer la position des noeuds au niveau de l'arbre

  let root = new Node('Root', rootMatrix, rootBound, [], 0, { x: 0, y: 0 });

  currentNodes.push({
    id: root.id,
    position: root.position,
    data: { label: "Racine", bound: rootBound },
    type: "tree",
  });

  // Enregistrer l'étape 1 : Initialisation
  steps.push({
    description: `Initialisation : Réduction de la matrice initiale. Borne inférieure de la racine calculée à ${rootBound}.`,
    matrix: rootMatrix.map((row) => [...row]),
    nodes: [...currentNodes],
    edges: [...currentEdges],
    paths: []
  });

  let queue = [root];

  while (queue.length > 0) {
    // Trier la file pour explorer en priorité le nœud avec la borne la plus faible (Little)
    queue.sort((a, b) => a.bound - b.bound);

    let node = queue.shift();

    // Condition d'arrêt : on a un cycle complet
    if (node.level === matrix.length) {
      steps.push({
        description: `Solution optimale trouvée ! Coût total : ${node.bound}.`,
        matrix: node.matrix.map((row) => [...row]),
        nodes: [...currentNodes],
        edges: [...currentEdges],
        paths: [...node.path]
      });
      return steps; // Retourne l'historique complet
    }

    let selectedZero = selectBestZero(node.matrix);
    if (!selectedZero) continue; 
    
    let { i, j, penalty } = selectedZero;

    let excludeNode = excludeEdge(node, i, j, penalty, stepXY, villes);
    let includeNode = includeEdge(node, i, j, stepXY, villes);

    // Mise à jour des nœuds visuels
    currentNodes.push(
      {
        id: excludeNode.id,
        position: excludeNode.position,
        data: { label: `${villes[i]}${villes[j]}`, bound: excludeNode.bound, type: 'excluded' },
        type: "tree",
      },
      {
        id: includeNode.id,
        position: includeNode.position,
        data: { label: includeNode.id, bound: includeNode.bound, type: 'included' },
        type: "tree",
      }
    );

    // Mise à jour des arêtes visuelles
    currentEdges.push(
      {
        id: `${node.id}-${excludeNode.id}`,
        source: node.id,
        target: excludeNode.id
      },
      {
        id: `${node.id}-${includeNode.id}`,
        source: node.id,
        target: includeNode.id
      }
    );

    // Enregistrer l'étape : Branchement
    steps.push({
      description: `Évaluation du meilleur zéro à la position (${villes[i]}, ${villes[j]}) avec un regret de ${penalty}. Création des branches d'inclusion et d'exclusion.`,
      matrix: node.matrix.map((row) => [...row]),
      nodes: [...currentNodes],
      edges: [...currentEdges],
      paths: [...node.path] // Chemins validés jusqu'à ce parent
    });
    queue = []

    // Ajout à la file sans la vider (pour permettre le Branch & Bound)
    queue.push(excludeNode);
    queue.push(includeNode);
  }

  return steps;
}