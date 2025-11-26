import type { TreeNode } from './main';

function generateRandomProbabilities(children: TreeNode[]) {
  const probabilities = children.map(() => Math.random());
  const sum = probabilities.reduce((a, b) => a + b, 0);
  return probabilities.map((p) => p / sum);
}

function assignRandomProbabilities(node: TreeNode) {
  if (node.children.length > 0) {
    const probabilities = generateRandomProbabilities(node.children);
    node.children.forEach((child, i) => {
      child.probability = probabilities[i];
      assignRandomProbabilities(child);
    });
  }
}

function renderNodeControls(
  node: TreeNode,
  path: number[],
  parentElement: HTMLElement,
  controlsDiv: HTMLElement,
  treeData: TreeNode,
  onUpdate: (data: TreeNode) => void
) {
  const nodeDiv = document.createElement('div');
  nodeDiv.style.marginLeft = `${path.length * 20}px`;
  nodeDiv.style.marginBottom = '10px';
  nodeDiv.style.padding = '10px';
  nodeDiv.style.border = '1px solid #eee';
  nodeDiv.style.borderRadius = '4px';

  const nameSpan = document.createElement('span');
  nameSpan.textContent = node.name;
  nameSpan.style.marginRight = '10px';
  nameSpan.style.fontWeight = 'bold';

  const addChildBtn = document.createElement('button');
  addChildBtn.textContent = 'Add Child';
  addChildBtn.style.marginRight = '5px';
  addChildBtn.style.padding = '3px 8px';
  addChildBtn.style.fontSize = '12px';

  addChildBtn.addEventListener('click', () => {
    const childName = prompt('Enter child name:');
    if (childName) {
      node.children.push({ name: childName, children: [] });
      assignRandomProbabilities(treeData);
      onUpdate(treeData);
      renderTreeControls(controlsDiv, treeData, onUpdate);
    }
  });

  nodeDiv.appendChild(nameSpan);
  nodeDiv.appendChild(addChildBtn);

  if (node.probability !== undefined) {
    const probSpan = document.createElement('span');
    probSpan.textContent = `(${(node.probability * 100).toFixed(0)}%)`;
    probSpan.style.marginLeft = '10px';
    probSpan.style.color = '#666';
    nodeDiv.appendChild(probSpan);
  }

  parentElement.appendChild(nodeDiv);

  node.children.forEach((child, index) => {
    renderNodeControls(
      child,
      [...path, index],
      parentElement,
      controlsDiv,
      treeData,
      onUpdate
    );
  });
}

function renderTreeControls(
  controlsDiv: HTMLElement,
  treeData: TreeNode,
  onUpdate: (data: TreeNode) => void
) {
  const existingTreeControls = controlsDiv.querySelector('.tree-controls');
  if (existingTreeControls) {
    existingTreeControls.remove();
  }

  const treeControls = document.createElement('div');
  treeControls.className = 'tree-controls';
  treeControls.style.marginTop = '20px';

  renderNodeControls(
    treeData,
    [],
    treeControls,
    controlsDiv,
    treeData,
    onUpdate
  );
  controlsDiv.appendChild(treeControls);
}

export function createControls(
  container: HTMLElement,
  treeData: TreeNode,
  onUpdate: (data: TreeNode) => void
) {
  const controlsDiv = document.createElement('div');
  controlsDiv.style.marginBottom = '20px';
  controlsDiv.style.padding = '20px';
  controlsDiv.style.border = '1px solid #ccc';
  controlsDiv.style.borderRadius = '4px';

  const rootNameInput = document.createElement('input');
  rootNameInput.type = 'text';
  rootNameInput.placeholder = 'Root event name';
  rootNameInput.value = treeData.name;
  rootNameInput.style.marginRight = '10px';
  rootNameInput.style.padding = '5px';

  rootNameInput.addEventListener('input', () => {
    treeData.name = rootNameInput.value || 'Event';
    onUpdate(treeData);
  });

  const generateProbabilitiesButton = document.createElement('button');
  generateProbabilitiesButton.textContent = 'Generate Random Probabilities';
  generateProbabilitiesButton.style.marginRight = '10px';
  generateProbabilitiesButton.style.padding = '5px 10px';

  generateProbabilitiesButton.addEventListener('click', () => {
    assignRandomProbabilities(treeData);
    onUpdate(treeData);
  });

  controlsDiv.appendChild(rootNameInput);
  controlsDiv.appendChild(generateProbabilitiesButton);

  container.appendChild(controlsDiv);

  renderTreeControls(controlsDiv, treeData, onUpdate);
  onUpdate(treeData);

  return controlsDiv;
}

export function assignRandomProbabilitiesToTree(treeData: TreeNode) {
  assignRandomProbabilities(treeData);
}
