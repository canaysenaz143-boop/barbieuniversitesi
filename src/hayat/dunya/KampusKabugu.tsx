// Oyuncu bir iç mekândayken kampüsü (binalar, ağaçlar, araba, yayalar) çizmez: iç mekân ayrı bir sahnedir.
import { useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { mekanDurumu } from '../mekan';

export function KampusKabugu({ children }: { children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => { if (g.current) g.current.visible = mekanDurumu.mekan === 'kampus'; });
  return <group ref={g}>{children}</group>;
}
