import { useCallback } from 'react';
import type { QueryExecuteOptions } from '@tanstack/react-query';
import { type Node, useReactFlow, type XYPosition } from '@xyflow/react';
import type { FormikConfig, FormikHelpers } from 'formik';
import { queryClient } from 'tanstack-query';

import { createMessageToast } from 'components/ui/ToastContainer';

import type { Block, BlockRequestWritable, DiagramBlock } from 'api';

import type { NodeType } from '../enums';
import { convertDiagramBlockToNode } from '../utils/nodes';
import useReactFlowCentralPosition from './useReactFlowCentralPosition';

type FormikValues<T extends Record<string, any>> = Pick<
  BlockRequestWritable,
  keyof XYPosition
> &
  T;

export interface BlockFormikSubmitOptions<
  TBlock extends Block,
  TDiagramBlock extends DiagramBlock,
  TFormikValues extends Record<string, any>,
> {
  messages: {
    add: {
      success: string;
      error: string;
    };
    edit: {
      success: string;
      error: string;
    };
  };
  type: NodeType;
  action: 'add' | 'edit';
  diagramBlockQueryOptions: (
    id: number,
  ) => QueryExecuteOptions<TDiagramBlock, any, TDiagramBlock, TDiagramBlock, any>;
  saveBlock: (
    values: FormikValues<TFormikValues>,
    helpers: FormikHelpers<TFormikValues>,
  ) => Promise<TBlock>;
  normalizeFieldName?: (fieldName: string) => string;
  onHide?: (
    id: number,
    values: FormikValues<TFormikValues>,
    helpers: FormikHelpers<TFormikValues>,
  ) => void;
}

function useBlockFormikSubmit<
  TBlock extends Block,
  TDiagramBlock extends DiagramBlock,
  TFormikValues extends Record<string, any>,
>(
  factory: () => BlockFormikSubmitOptions<TBlock, TDiagramBlock, TFormikValues>,
  deps: React.DependencyList,
) {
  const reactFlow = useReactFlow();
  const getReactFlowCentralPosition = useReactFlowCentralPosition();

  return useCallback<FormikConfig<TFormikValues>['onSubmit']>(
    async (values, helpers) => {
      const {
        messages,
        type,
        action,
        diagramBlockQueryOptions,
        saveBlock,
        normalizeFieldName,
        onHide,
      } = factory();
      const { setFieldError } = helpers;

      let diagramBlock: TDiagramBlock;
      const position: XYPosition | null =
        action === 'add' ? getReactFlowCentralPosition() : null;

      try {
        const { id } = await saveBlock(
          position ? { ...values, ...position } : values,
          helpers,
        );
        diagramBlock = await queryClient.query(diagramBlockQueryOptions(id));
      } catch (error: any) {
        const errors: { attr?: string; detail: string }[] = Array.isArray(error?.errors)
          ? error.errors
          : [];

        for (const item of errors) {
          if (!item.attr) continue;
          setFieldError(normalizeFieldName?.(item.attr) ?? item.attr, item.detail);
        }

        createMessageToast({ message: messages[action].error, level: 'error' });
        return;
      }

      const newNode: Node = convertDiagramBlockToNode(type, diagramBlock);

      reactFlow.setNodes((prevNodes) => {
        const newNodes: Node[] = [...prevNodes];
        const existingNodeIndex = newNodes.findIndex((node) => node.id === newNode.id);

        if (existingNodeIndex !== -1) {
          newNodes[existingNodeIndex] = newNode;
        } else {
          newNodes.push(newNode);
        }

        return newNodes;
      });

      if (action === 'add') {
        reactFlow.fitView({
          maxZoom: Math.max(1, reactFlow.getZoom()),
          duration: 450,
          nodes: [newNode],
        });
      }

      onHide?.(diagramBlock.id, values, helpers);
      createMessageToast({ message: messages[action].success, level: 'success' });
    },
    [...deps, reactFlow, getReactFlowCentralPosition],
  );
}

export default useBlockFormikSubmit;
