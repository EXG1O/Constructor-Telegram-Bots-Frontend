import React, { type ReactElement } from 'react';
import { Outlet, useNavigation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { extendedUsersGetUserOptions } from 'tanstack-query/queries';

import ConfirmModal from 'components/shared/ConfirmModal';
import Spinner from 'components/ui/Spinner';
import ToastContainer from 'components/ui/ToastContainer';

import AcceptTermsModal from './components/AcceptTermsModal';
import Footer from './components/Footer';
import Header from './components/Header';

function Root(): ReactElement {
  const userAcceptedTermsQuery = useQuery({
    ...extendedUsersGetUserOptions(),
    select: (data) => data.accepted_terms,
    notifyOnChangeProps: ['data', 'isSuccess'],
  });

  const navigation = useNavigation();

  return (
    <>
      {userAcceptedTermsQuery.isSuccess && !userAcceptedTermsQuery.data && (
        <AcceptTermsModal />
      )}
      <ConfirmModal />
      <ToastContainer />
      <Header />
      {navigation.state === 'idle' ? (
        <Outlet />
      ) : (
        <main className='flex flex-auto items-center justify-center'>
          <Spinner size='lg' />
        </main>
      )}
      <Footer />
    </>
  );
}

export default Root;
