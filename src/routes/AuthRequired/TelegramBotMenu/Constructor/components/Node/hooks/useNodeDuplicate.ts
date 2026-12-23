import { useCallback } from 'react';
import type { QueryExecuteOptions } from '@tanstack/react-query';
import { type Node, useReactFlow } from '@xyflow/react';
import { queryClient } from 'tanstack-query';

import { useConfirmModalStore } from 'components/shared/ConfirmModal/store';
import { createMessageToast } from 'components/ui/ToastContainer';

import type { Block, DiagramBlock } from 'api';

import type { NodeType } from '../../../enums';
import { convertDiagramBlockToNode } from '../../../utils/nodes';

export interface NodeDuplicateOptions<
  TBlock extends Block,
  TDiagramBlock extends DiagramBlock,
> {
  title: string;
  text: string;
  messages: {
    success: string;
    error: string;
  };
  nodeID: string;
  type: NodeType;
  suffix?: string;
  x: number;
  y: number;
  blockQueryOptions: QueryExecuteOptions<TBlock, any, TBlock, TBlock, any>;
  diagramBlockQueryOptions: (
    id: number,
  ) => QueryExecuteOptions<TDiagramBlock, any, TDiagramBlock, TDiagramBlock, any>;
  createBlock: (data: TBlock) => Promise<TBlock>;
}

function useNodeDuplicate<TBlock extends Block, TDiagramBlock extends DiagramBlock>(
  factory: () => NodeDuplicateOptions<TBlock, TDiagramBlock>,
  deps: React.DependencyList,
): () => void {
  const reactFlow = useReactFlow();

  const showConfirmModal = useConfirmModalStore((state) => state.showModal);
  const hideConfirmModal = useConfirmModalStore((state) => state.hideModal);
  const setLoadingConfirmModal = useConfirmModalStore((state) => state.setLoading);

  return useCallback(() => {
    const {
      title,
      text,
      messages,
      nodeID,
      type,
      suffix,
      x,
      y,
      blockQueryOptions,
      diagramBlockQueryOptions,
      createBlock,
    } = factory();

    showConfirmModal({
      title,
      text,
      onConfirm: async () => {
        setLoadingConfirmModal(true);

        let newDiagramBlock: TDiagramBlock;

        try {
          const sourceBlock: TBlock = await queryClient.query(blockQueryOptions);
          const newBlock: TBlock = await createBlock({
            ...sourceBlock,
            name: sourceBlock.name + (suffix ?? ' (Duplicate)'),
            x: x + 50,
            y: y + 50,
          });
          newDiagramBlock = await queryClient.query(
            diagramBlockQueryOptions(newBlock.id),
          );
        } catch {
          setLoadingConfirmModal(false);
          createMessageToast({ message: messages.error, level: 'error' });
          return;
        }

        const newNode: Node = convertDiagramBlockToNode(type, newDiagramBlock);

        reactFlow.addNodes(newNode);
        reactFlow.fitView({
          maxZoom: Math.max(1, reactFlow.getZoom()),
          duration: 450,
          nodes: [{ id: nodeID }, newNode],
        });

        hideConfirmModal();
        createMessageToast({ message: messages.success, level: 'success' });
      },
      onCancel: null,
    });
  }, deps);
}

export default useNodeDuplicate;
