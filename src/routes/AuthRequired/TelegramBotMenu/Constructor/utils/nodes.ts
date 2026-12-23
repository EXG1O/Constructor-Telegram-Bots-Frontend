import type { Node } from '@xyflow/react';

import type { DiagramBlock } from 'api';

import type { NodeType } from '../enums';

export interface NodeID {
  type: NodeType;
  id: number;
}

export function parseNodeID(nodeID: string): NodeID {
  const [type, id] = nodeID.split(':');
  return { type: type as NodeType, id: Number(id) };
}

export function buildNodeID(nodeID: NodeID): string {
  return [nodeID.type, nodeID.id].join(':');
}

export function convertDiagramBlockToNode(
  type: NodeType,
  diagramBlock: DiagramBlock,
): Node {
  const { x, y } = diagramBlock;
  return {
    id: buildNodeID({ type, id: diagramBlock.id }),
    type,
    position: { x: x ?? 0, y: y ?? 0 },
    data: diagramBlock,
  };
}

export function convertDiagramBlocksToNodes(
  diagramBlocks: Record<NodeType, DiagramBlock[]>,
): Node[] {
  return Object.entries(diagramBlocks).flatMap(([type, blocks]) =>
    blocks.map((block) => convertDiagramBlockToNode(type as NodeType, block)),
  );
}

export function mergeNodes(sourceNodes: Node[], targetNodes: Node[]): Node[] {
  const targetNodesByID = new Map<string, Node>(
    targetNodes.map((node) => [node.id, node]),
  );

  return sourceNodes.map((sourceNode) => {
    const targetNode: Node | undefined = targetNodesByID.get(sourceNode.id);
    if (!targetNode) return sourceNode;
    return { ...targetNode, data: sourceNode.data };
  });
}
