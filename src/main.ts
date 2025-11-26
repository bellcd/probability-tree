import * as d3 from 'd3';
import { createControls, assignRandomProbabilitiesToTree } from './controls';

export type TreeNode = {
  name: string;
  probability?: number;
  children: TreeNode[];
};

type Dimensions = {
  width: number;
  height: number;
  margin: { top: number; right: number; bottom: number; left: number };
};

function createSvg(container: HTMLElement, dimensions: Dimensions) {
  d3.select(container).selectAll('*').remove();

  const svg = d3
    .select(container)
    .append('svg')
    .attr('width', dimensions.width)
    .attr('height', dimensions.height);

  const g = svg
    .append('g')
    .attr(
      'transform',
      `translate(${dimensions.margin.left},${dimensions.margin.top})`
    );

  return { svg, g };
}

function createTreeLayout<T>(dimensions: Dimensions): d3.TreeLayout<T> {
  return d3
    .tree<T>()
    .size([
      dimensions.width - dimensions.margin.left - dimensions.margin.right,
      dimensions.height - dimensions.margin.top - dimensions.margin.bottom,
    ]);
}

function createLinkGenerator<T>(): d3.Link<
  any,
  d3.HierarchyLink<T>,
  d3.HierarchyNode<T>
> {
  return (
    d3
      // TODO: Support a horizontal tree layout
      .linkVertical<d3.HierarchyLink<T>, d3.HierarchyNode<T>>()
      .x((d) => d.x ?? 0)
      .y((d) => d.y ?? 0)
  );
}

function renderLinks<T extends TreeNode>(
  g: d3.Selection<SVGGElement, unknown, null, undefined>,
  root: d3.HierarchyNode<T>,
  linkGenerator: d3.Link<any, d3.HierarchyLink<T>, d3.HierarchyNode<T>>
) {
  const links = g
    .selectAll('.link')
    .data(root.links())
    .join('path')
    .attr('class', 'link')
    .attr('d', linkGenerator)
    .attr('fill', 'none')
    .attr('stroke', '#333')
    .attr('stroke-width', 2);

  links.each(function (d) {
    const linkNode = d3.select(this).node();
    if (linkNode instanceof SVGPathElement) {
      const pathLength = linkNode.getTotalLength();
      const midPoint = linkNode.getPointAtLength(pathLength / 2);
      const probability = d.target.data.probability;

      if (probability !== undefined) {
        g.append('text')
          .attr('x', midPoint.x)
          .attr('y', midPoint.y - 10)
          .attr('text-anchor', 'middle')
          .style('font-size', '14px')
          .style('fill', '#666')
          .text(`${(probability * 100).toFixed(0)}%`);
      }
    }
  });
}

function renderNodes<T extends TreeNode>(
  g: d3.Selection<SVGGElement, unknown, null, undefined>,
  root: d3.HierarchyNode<T>
) {
  const nodes = g
    .selectAll('.node')
    .data(root.descendants())
    .join('g')
    .attr('class', 'node')
    .attr('transform', (d) => `translate(${d.x},${d.y})`);

  nodes
    .append('circle')
    .attr('r', 20)
    .attr('fill', '#4a90e2')
    .attr('stroke', '#2c5aa0')
    .attr('stroke-width', 2);

  nodes
    .append('text')
    .attr('dy', 5)
    .attr('text-anchor', 'middle')
    .style('font-size', '12px')
    .style('fill', '#fff')
    .style('font-weight', 'bold')
    .text((d) => {
      const label = d.data.name;
      return label.length > 10 ? label.substring(0, 10) : label;
    });
}

function renderTree(container: HTMLElement, treeData: TreeNode) {
  const dimensions: Dimensions = {
    width: 800,
    height: 600,
    margin: { top: 50, right: 50, bottom: 50, left: 50 },
  };

  const { g } = createSvg(container, dimensions);
  const root = d3.hierarchy<TreeNode>(treeData);
  const treeLayout = createTreeLayout<TreeNode>(dimensions);
  treeLayout(root);

  const linkGenerator = createLinkGenerator<TreeNode>();
  renderLinks(g, root, linkGenerator);
  renderNodes(g, root);
}

const app = document.getElementById('app');
const controlsContainer = document.getElementById('controls');

if (app && controlsContainer) {
  let treeData: TreeNode = {
    name: 'Event',
    children: [],
  };

  assignRandomProbabilitiesToTree(treeData);

  createControls(controlsContainer, treeData, (data) => {
    renderTree(app, data);
  });
}
