import { ReactNode } from 'react';
import './style.css';

export default function AppLayout({ children }: Readonly<{ children: ReactNode }>) {
  return children;
}
