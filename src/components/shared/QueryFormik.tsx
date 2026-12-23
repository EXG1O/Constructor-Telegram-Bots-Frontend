import React, {
  type ReactElement,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  type QueryKey,
  useQuery,
  type UseQueryOptions,
  type UseQueryResult,
} from '@tanstack/react-query';
import { Formik, type FormikConfig, type FormikProps, type FormikValues } from 'formik';

export interface QueryFormikChildrenProps<TValues extends FormikValues, TData, TError> {
  formik: FormikProps<TValues>;
  query: UseQueryResult<TData, TError>;
  isLoading: boolean;
}

export interface QueryFormikProps<
  TValues extends FormikValues,
  TData extends { id: number },
  TError,
  TQueryKey extends QueryKey,
  TSnapshot = TData,
> extends Omit<
  FormikConfig<TValues>,
  'enableReinitialize' | 'initialValues' | 'children'
> {
  visible: boolean;
  queryOptions: Omit<UseQueryOptions<TData, TError, TData, TQueryKey>, 'select'>;
  prepareSnapshot?: (data: TData) => Promise<TSnapshot> | TSnapshot;
  getInitialValues: (snapshot: TSnapshot | null) => TValues;
  onQueryError?: () => void;
  children?:
    | ((props: QueryFormikChildrenProps<TValues, TData, TError>) => ReactNode)
    | ReactNode;
}

function QueryFormik<
  TValues extends FormikValues,
  TData extends { id: number },
  TError,
  TQueryKey extends QueryKey,
  TSnapshot = TData,
>({
  innerRef,
  visible: isVisible,
  queryOptions,
  prepareSnapshot,
  getInitialValues,
  onQueryError,
  children,
  ...props
}: QueryFormikProps<TValues, TData, TError, TQueryKey, TSnapshot>): ReactElement {
  const query = useQuery(queryOptions);
  const { data, isFetching, isSuccess, isError, isEnabled, isStale, refetch } = query;

  const [snapshot, setSnapshot] = useState<TSnapshot | null>(null);
  const activeIDRef = useRef<number | null>(null);

  const formikRef = useRef<FormikProps<TValues> | null>(null);

  const initialValues = useMemo<TValues>(() => getInitialValues(null), []);

  useEffect(() => {
    if (!isError || snapshot) return;
    onQueryError?.();
  }, [isError, snapshot]);

  useEffect(() => {
    if (isVisible && isEnabled && isStale) {
      refetch();
    }
  }, [isVisible]);

  useEffect(() => {
    if (
      !isVisible ||
      !isEnabled ||
      isStale ||
      isFetching ||
      !isSuccess ||
      data?.id === activeIDRef.current
    )
      return;

    let shouldIgnore: boolean = false;

    (async () => {
      try {
        const nextSnapshot: TSnapshot = prepareSnapshot
          ? await prepareSnapshot(data)
          : (data as unknown as TSnapshot);

        if (!shouldIgnore) {
          formikRef.current?.resetForm({ values: getInitialValues(nextSnapshot) });
          activeIDRef.current = data.id;
          setSnapshot(nextSnapshot);
        }
      } catch {
        if (shouldIgnore) {
          return;
        }
        onQueryError?.();
      }
    })();

    return () => {
      shouldIgnore = true;
    };
  }, [isVisible, isEnabled, isStale, isFetching, isSuccess, data]);

  function mergeInnerRefs(formik: FormikProps<TValues> | null): void {
    formikRef.current = formik;
    if (typeof innerRef === 'function') {
      innerRef(formik);
    } else if (innerRef) {
      innerRef.current = formik;
    }
  }

  return (
    <Formik {...props} innerRef={mergeInnerRefs} initialValues={initialValues}>
      {(formik) =>
        typeof children === 'function'
          ? children({
              formik: {
                ...formik,
                resetForm: (nextState) => {
                  formik.resetForm(nextState ?? { values: getInitialValues(null) });
                  activeIDRef.current = null;
                  setSnapshot(null);
                },
              },
              query,
              isLoading: formik.isSubmitting || (isEnabled && !snapshot),
            })
          : children
      }
    </Formik>
  );
}

export default QueryFormik;
