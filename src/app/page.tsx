import React from 'react';
import { Navbar } from '@/components/navbar/navbar';
import { CosmicWorld } from '@/components/world/cosmic-world';

export default function Portfolio() {
  return (
    <div className="min-h-screen text-foreground">
      <Navbar />
      <CosmicWorld />
    </div>
  );
}
