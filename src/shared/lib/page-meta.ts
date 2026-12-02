import type { MetaDescriptor } from 'react-router';
import { SITE_NAME } from '../constants/site';

type PageMeta = {
  title: string;
  description: string;
};

export const pageTitle = (name: string) => `${name} | ${SITE_NAME}`;

export const createPageMeta = ({
  title,
  description,
}: PageMeta): MetaDescriptor[] => [
  { title: pageTitle(title) },
  { name: 'description', content: description },
];
