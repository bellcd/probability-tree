import * as d3 from 'd3';

const app = document.getElementById('app');

if (app) {
  app.innerHTML = '<h1>Probability Tree</h1>';

  const width = 800;
  const height = 600;
  const margin = { top: 50, right: 50, bottom: 50, left: 50 };

  const svg = d3
    .select(app)
    .append('svg')
    .attr('width', width)
    .attr('height', height);

  const g = svg
    .append('g')
    .attr('transform', `translate(${margin.left},${margin.top})`);

  const treeData = {
    name: 'Event',
    children: [
      { name: 'Outcome 1', probability: 0.5 },
      { name: 'Outcome 2', probability: 0.5 },
    ],
  };

  type TreeNode = {
    name: string;
    probability?: number;
    children?: TreeNode[];
  };

  const root = d3.hierarchy<TreeNode>(treeData);
  const treeLayout = d3
    .tree<TreeNode>()
    .size([
      height - margin.top - margin.bottom,
      width - margin.left - margin.right,
    ]);
  treeLayout(root);

  const linkGenerator = d3
    .linkHorizontal<d3.HierarchyLink<TreeNode>, d3.HierarchyNode<TreeNode>>()
    .x((d) => d.y ?? 0)
    .y((d) => d.x ?? 0);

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

  const nodes = g
    .selectAll('.node')
    .data(root.descendants())
    .join('g')
    .attr('class', 'node')
    .attr('transform', (d) => `translate(${d.y},${d.x})`);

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
