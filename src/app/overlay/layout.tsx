import { ReactNode } from 'react';
import './style.css';

export default function OverlayLayout({ children }: Readonly<{ children: ReactNode }>) {
  return children;
}
