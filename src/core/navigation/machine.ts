// Explicit scene navigation state machine. Pure data + a transition function;
// the store calls `transition` and the camera rig follows `SCENES[state].shot`.

export type SceneState =
  | 'daily'
  | 'exterior'
  | 'interior'
  | 'selection'
  | 'workbench'
  | 'calendar'
  | 'viewer';

export type NavEvent =
  | 'VISIT_SHOP'
  | 'SHOW_DAILY'
  | 'ENTER'
  | 'EXIT'
  | 'GO_SELECTION'
  | 'GO_WORKBENCH'
  | 'GO_CALENDAR'
  | 'OPEN_BOUQUET'
  | 'BACK';

/** Environments a scene needs mounted. Anything not listed is unmounted and disposed. */
export type EnvironmentId = 'dailyStage' | 'exterior' | 'interior';

export interface SceneDefinition {
  /** Camera shot id from assets/cameras.ts. */
  shot: string;
  environments: EnvironmentId[];
  /** Whether cursor parallax is allowed in this scene. */
  parallax: boolean;
  label: string;
}

export const SCENES: Record<SceneState, SceneDefinition> = {
  daily: { shot: 'daily', environments: ['dailyStage'], parallax: true, label: "Today's Bouquet" },
  exterior: { shot: 'exterior', environments: ['exterior'], parallax: true, label: 'Storefront' },
  // The exterior stays mounted inside so the street is visible through the window.
  interior: { shot: 'interior', environments: ['interior', 'exterior'], parallax: true, label: 'Flower Shop' },
  selection: { shot: 'selection', environments: ['interior'], parallax: false, label: 'Flower Displays' },
  workbench: { shot: 'workbench', environments: ['interior'], parallax: false, label: 'Workbench' },
  calendar: { shot: 'calendar', environments: ['interior'], parallax: false, label: 'Memory Calendar' },
  viewer: { shot: 'workbench', environments: ['interior'], parallax: false, label: 'Saved Bouquet' },
};

const TABLE: Record<SceneState, Partial<Record<NavEvent, SceneState>>> = {
  daily: { VISIT_SHOP: 'exterior' },
  exterior: { ENTER: 'interior', SHOW_DAILY: 'daily', BACK: 'daily' },
  interior: {
    EXIT: 'exterior',
    BACK: 'exterior',
    GO_SELECTION: 'selection',
    GO_WORKBENCH: 'workbench',
    GO_CALENDAR: 'calendar',
  },
  selection: { GO_WORKBENCH: 'workbench', GO_CALENDAR: 'calendar', BACK: 'interior' },
  workbench: { GO_SELECTION: 'selection', GO_CALENDAR: 'calendar', BACK: 'selection' },
  calendar: { OPEN_BOUQUET: 'viewer', BACK: 'interior', GO_WORKBENCH: 'workbench' },
  viewer: { BACK: 'calendar', GO_CALENDAR: 'calendar', GO_WORKBENCH: 'workbench' },
};

export function transition(state: SceneState, event: NavEvent): SceneState | null {
  return TABLE[state][event] ?? null;
}

export function canTransition(state: SceneState, event: NavEvent): boolean {
  return transition(state, event) !== null;
}

export function availableEvents(state: SceneState): NavEvent[] {
  return Object.keys(TABLE[state]) as NavEvent[];
}

/** Environments needed while moving between two scenes (both sets stay mounted). */
export function environmentsFor(...states: SceneState[]): EnvironmentId[] {
  return [...new Set(states.flatMap((s) => SCENES[s].environments))];
}

/**
 * Shortest event sequence from one scene to another (BFS over the table),
 * used for shortcuts like "open the calendar" from the storefront.
 */
export function findPath(from: SceneState, to: SceneState): NavEvent[] | null {
  if (from === to) return [];
  const queue: Array<{ state: SceneState; path: NavEvent[] }> = [{ state: from, path: [] }];
  const seen = new Set<SceneState>([from]);
  while (queue.length) {
    const { state, path } = queue.shift()!;
    for (const event of availableEvents(state)) {
      const next = transition(state, event)!;
      if (seen.has(next)) continue;
      const nextPath = [...path, event];
      if (next === to) return nextPath;
      seen.add(next);
      queue.push({ state: next, path: nextPath });
    }
  }
  return null;
}
