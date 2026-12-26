import { clamp } from '@/lib/math';
import type { Engine } from '../engine';
import { CONTACT } from '../score';
import { network } from './network';

export function contact(engine: Engine, x: number) {
  const gather = clamp(x / CONTACT.gather);
  engine.show(engine.paint('code', (pen) => network(pen, engine, gather)));
}
