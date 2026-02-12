/**
 * Global type definitions for Electro Kavir Chatbot
 */

export * from './common';
export * from './auth';
export * from './chat';
export * from './layout';
export * from './websocket';

export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
  'data-testid'?: string;
}

export type ButtonVariant = 'primary' | 'secondary' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';