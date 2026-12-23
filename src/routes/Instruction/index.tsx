import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useSuspenseQuery } from '@tanstack/react-query';

import type { RouteID } from 'routes';

import Markdown from 'components/ui/Markdown';
import Page from 'components/ui/Page';

import { extendedInstructionGetSectionListOptions } from './queries';

function Instruction(): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.Instruction}`, any>('instruction');

  const { data: sections } = useSuspenseQuery(
    extendedInstructionGetSectionListOptions({ lang: i18n.language }),
  );

  const title: string = t('title');

  return (
    <Page title={title} flex gutters className='flex-auto'>
      <h2 className='text-center text-4xl font-semibold text-foreground'>{title}</h2>
      {sections.map((section, index) => (
        <div key={index} className='w-full text-foreground'>
          <h3 className='mb-1 text-3xl font-semibold'>{section.title}</h3>
          <Markdown>{section.text}</Markdown>
        </div>
      ))}
    </Page>
  );
}

export default Instruction;
