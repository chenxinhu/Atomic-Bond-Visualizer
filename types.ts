export interface AtomProps {
  position: [number, number, number];
  color: string;
  radius: number;
  electronColor: string;
  electronCount: number;
  cloudOpacity: number;
  label: string;
  isCore?: boolean;
}

export interface VisualizationState {
  progress: number; // 0 to 1
  bondingStage: 'separated' | 'approaching' | 'bonding' | 'bonded';
}

export interface StageInfo {
  title: string;
  description: string;
  scientificNote: string;
}

export const ATOM_COLORS = {
  h: "#22d3ee",        // Cyan (Hydrogen)
  oBond: "#facc15",    // Yellow (Oxygen Bonding Valence)
  oLone: "#e879f9",    // Purple (Oxygen Lone Pairs)
  oCore: "#f43f5e",    // Red (Oxygen Core)
  bond: "#a3e635"      // Lime Green (Shared Covalent Bond)
};
