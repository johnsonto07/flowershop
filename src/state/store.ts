// Application store. Wires UI and scene components to core logic and the
// data layer. Components never touch storage directly.

import { create } from 'zustand';
import { flowerRegistry } from '../assets/flowers';
import { DAILY_MESSAGES } from '../assets/messages';
import { autoArrange, placeNewStem } from '../core/bouquet/arrange';
import { generateDailyBouquet } from '../core/bouquet/generateDaily';
import { cloneArrangement } from '../core/bouquet/serialize';
import { remainingInTray } from '../core/bouquet/summary';
import { toDateKey } from '../core/date';
import { createId } from '../core/ids';
import { findPath, transition, type NavEvent, type SceneState } from '../core/navigation/machine';
import {
  ARRANGEMENT_SCHEMA_VERSION,
  type Arrangement,
  type BouquetRecord,
  type DateKey,
  type Role,
  type SelectionItem,
  type StemPlacement,
} from '../core/types';
import { cancelGift, getOrCreateDaily, scheduleGift, type DailyDeps } from '../data/dailyService';
import { IndexedDbStorage, indexedDbAvailable } from '../data/indexedDbStorage';
import { MemoryStorage } from '../data/memoryStorage';
import { BouquetRepository } from '../data/repository';
import type { StorageAdapter } from '../data/storage';
import { captureService } from './captureService';
import { playSound } from './sound';

const emptyArrangement = (): Arrangement => ({
  schemaVersion: ARRANGEMENT_SCHEMA_VERSION,
  stems: [],
  wrap: { paperId: 'kraft', ribbonId: 'ivory' },
});

export interface WorkbenchState {
  arrangement: Arrangement;
  selectedStemId: string | null;
  /** Turntable rotation of the whole bouquet, radians. Display only. */
  spin: number;
  title: string;
  message: string;
}

export interface CalendarState {
  year: number;
  month: number;
  selectedDate: DateKey;
  favoritesOnly: boolean;
  view: 'month' | 'wall';
}

export interface AppState {
  status: 'loading' | 'ready' | 'error';
  error?: string;
  storageName: string;
  today: DateKey;
  role: Role;

  scene: SceneState;
  previousScene: SceneState | null;
  /** Increments on every scene change so the camera rig can restart. */
  transitionId: number;
  transitioning: boolean;

  records: BouquetRecord[];
  previews: Record<string, string>;
  dailyId: string | null;

  selection: SelectionItem[];
  inspectedFlowerId: string | null;
  workbench: WorkbenchState;
  viewerRecordId: string | null;
  calendar: CalendarState;
  senderOpen: boolean;
  toast: string | null;
  greeting: string | null;

  init(storage?: StorageAdapter): Promise<void>;
  checkDate(): Promise<void>;
  dispatch(event: NavEvent): boolean;
  goTo(target: SceneState): boolean;
  completeTransition(): void;
  setRole(role: Role): void;
  setSenderOpen(open: boolean): void;
  showToast(message: string | null): void;
  setGreeting(message: string | null): void;

  refreshRecords(): Promise<void>;
  ensurePreview(id: string): Promise<void>;
  saveDaily(): Promise<void>;

  inspectFlower(flowerId: string | null): void;
  changeQuantity(flowerId: string, colorId: string, delta: number): void;
  clearSelection(): void;

  prepareWorkbench(): void;
  addStem(flowerId: string, colorId: string): void;
  addAllFromTray(): void;
  removeStem(id: string): void;
  selectStem(id: string | null): void;
  updateStem(id: string, patch: Partial<Omit<StemPlacement, 'id' | 'flowerId'>>): void;
  autoArrangeWorkbench(): void;
  setSpin(spin: number): void;
  setWrap(patch: Partial<Arrangement['wrap']>): void;
  setWorkbenchText(patch: Partial<Pick<WorkbenchState, 'title' | 'message'>>): void;
  resetWorkbench(): void;
  loadIntoWorkbench(arrangement: Arrangement): void;
  finalizeWorkbench(): Promise<BouquetRecord | null>;

  sendGift(input: { dateKey: DateKey; message?: string; arrangement: Arrangement; paletteId?: string }): Promise<void>;
  draftGift(dateKey: DateKey, salt: string): { arrangement: Arrangement; paletteId: string };
  cancelGift(id: string): Promise<void>;

  toggleFavorite(id: string): Promise<void>;
  deleteRecord(id: string): Promise<void>;
  openRecord(id: string): void;
  setCalendar(patch: Partial<CalendarState>): void;
}

let repo: BouquetRepository | null = null;
const deps = (): DailyDeps => {
  if (!repo) throw new Error('Store not initialised');
  return { repo, registry: flowerRegistry, messages: DAILY_MESSAGES };
};

/** Test hook. */
export function getRepository() {
  return repo;
}

const ROLE_KEY = 'settings:role';
let storageRef: StorageAdapter | null = null;
let initPromise: Promise<void> | null = null;

export const useAppStore = create<AppState>()((set, get) => {
  const now = new Date();
  const today = toDateKey(now);

  const capturePreview = async (id: string) => {
    const dataUrl = captureService.capture();
    if (!dataUrl || !repo) return;
    await repo.setPreview(id, dataUrl);
    set((s) => ({ previews: { ...s.previews, [id]: dataUrl } }));
  };

  const updateWorkbench = (fn: (w: WorkbenchState) => Partial<WorkbenchState>) =>
    set((s) => ({ workbench: { ...s.workbench, ...fn(s.workbench) } }));

  const newStem = (flowerId: string, colorId: string): StemPlacement => ({
    id: createId('stem'),
    flowerId,
    colorId,
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    stemLength: flowerRegistry.get(flowerId)?.stem.defaultLength ?? 0.4,
  });

  async function doInit(storage?: StorageAdapter) {
    try {
      storageRef = storage ?? (indexedDbAvailable() ? new IndexedDbStorage() : new MemoryStorage());
      repo = new BouquetRepository(storageRef);
      const role = ((await storageRef.get(ROLE_KEY)) as Role | undefined) ?? 'recipient';
      const daily = await getOrCreateDaily(get().today, deps());
      set({ role, dailyId: daily.id, storageName: storageRef.name });
      await get().refreshRecords();
      set({ status: 'ready' });
    } catch (e) {
      console.error(e);
      set({ status: 'error', error: e instanceof Error ? e.message : String(e) });
    }
  }

  return {
    status: 'loading',
    storageName: '',
    today,
    role: 'recipient',
    scene: 'daily',
    previousScene: null,
    transitionId: 0,
    transitioning: false,
    records: [],
    previews: {},
    dailyId: null,
    selection: [],
    inspectedFlowerId: null,
    workbench: { arrangement: emptyArrangement(), selectedStemId: null, spin: 0, title: '', message: '' },
    viewerRecordId: null,
    calendar: { year: now.getFullYear(), month: now.getMonth(), selectedDate: today, favoritesOnly: false, view: 'month' },
    senderOpen: false,
    toast: null,
    greeting: null,

    async init(storage) {
      // StrictMode runs effects twice in development; initialise once.
      if (initPromise) return initPromise;
      initPromise = doInit(storage);
      return initPromise;
    },

    async checkDate() {
      const key = toDateKey(new Date());
      if (key === get().today || !repo) return;
      const daily = await getOrCreateDaily(key, deps());
      set({ today: key, dailyId: daily.id });
      await get().refreshRecords();
    },

    dispatch(event) {
      const { scene } = get();
      const next = transition(scene, event);
      if (!next) return false;
      set((s) => ({
        scene: next,
        previousScene: scene,
        transitionId: s.transitionId + 1,
        transitioning: true,
        greeting: null,
      }));
      if (event === 'ENTER') playSound('doorBell');
      if (next === 'workbench') get().prepareWorkbench();
      return true;
    },

    goTo(target) {
      const { scene } = get();
      const path = findPath(scene, target);
      if (!path) return false;
      if (path.length === 0) return true;
      set((s) => ({
        scene: target,
        previousScene: scene,
        transitionId: s.transitionId + 1,
        transitioning: true,
        greeting: null,
      }));
      if (target === 'workbench') get().prepareWorkbench();
      return true;
    },

    completeTransition() {
      set({ transitioning: false, previousScene: null });
    },

    setRole(role) {
      set({ role, senderOpen: role === 'sender' });
      void storageRef?.set(ROLE_KEY, role);
      void get().refreshRecords();
    },

    setSenderOpen(open) {
      set({ senderOpen: open });
    },

    showToast(message) {
      set({ toast: message });
    },

    setGreeting(message) {
      set({ greeting: message });
    },

    async refreshRecords() {
      if (!repo) return;
      const records = await repo.list();
      // A sender gift scheduled today may have replaced the daily.
      const daily = await repo.findDaily(get().today);
      set({ records, dailyId: daily?.id ?? get().dailyId });
    },

    async ensurePreview(id) {
      if (!repo || get().previews[id]) return;
      const url = await repo.getPreview(id);
      if (url) set((s) => ({ previews: { ...s.previews, [id]: url } }));
    },

    async saveDaily() {
      const { dailyId } = get();
      if (!repo || !dailyId) return;
      await repo.update(dailyId, { saved: true });
      await capturePreview(dailyId);
      playSound('save');
      await get().refreshRecords();
      set({ toast: 'Saved to your memory calendar.' });
    },

    inspectFlower(flowerId) {
      set({ inspectedFlowerId: flowerId });
    },

    changeQuantity(flowerId, colorId, delta) {
      set((s) => {
        const existing = s.selection.find((i) => i.flowerId === flowerId && i.colorId === colorId);
        const quantity = Math.max(0, Math.min(24, (existing?.quantity ?? 0) + delta));
        const rest = s.selection.filter((i) => !(i.flowerId === flowerId && i.colorId === colorId));
        if (quantity === 0) return { selection: rest };
        if (existing) return { selection: s.selection.map((i) => (i === existing ? { ...i, quantity } : i)) };
        return { selection: [...rest, { flowerId, colorId, quantity }] };
      });
    },

    clearSelection() {
      set({ selection: [] });
    },

    prepareWorkbench() {
      const { workbench, selection } = get();
      if (workbench.arrangement.stems.length > 0 || selection.length === 0) return;
      const stems = selection.flatMap((it) => Array.from({ length: it.quantity }, () => newStem(it.flowerId, it.colorId)));
      updateWorkbench((w) => ({
        arrangement: { ...w.arrangement, stems: autoArrange(stems, flowerRegistry) },
        selectedStemId: null,
      }));
    },

    addStem(flowerId, colorId) {
      updateWorkbench((w) => {
        const stem = placeNewStem(w.arrangement.stems, newStem(flowerId, colorId), flowerRegistry);
        return { arrangement: { ...w.arrangement, stems: [...w.arrangement.stems, stem] }, selectedStemId: stem.id };
      });
      playSound('paperRustle');
    },

    addAllFromTray() {
      const { selection, workbench } = get();
      for (const it of remainingInTray(selection, workbench.arrangement)) {
        for (let i = 0; i < it.quantity; i++) get().addStem(it.flowerId, it.colorId);
      }
    },

    removeStem(id) {
      updateWorkbench((w) => ({
        arrangement: { ...w.arrangement, stems: w.arrangement.stems.filter((s) => s.id !== id) },
        selectedStemId: w.selectedStemId === id ? null : w.selectedStemId,
      }));
    },

    selectStem(id) {
      updateWorkbench(() => ({ selectedStemId: id }));
    },

    updateStem(id, patch) {
      updateWorkbench((w) => ({
        arrangement: {
          ...w.arrangement,
          stems: w.arrangement.stems.map((s) => {
            if (s.id !== id) return s;
            const next = { ...s, ...patch };
            next.stemLength = flowerRegistry.clampStemLength(s.flowerId, next.stemLength);
            return next;
          }),
        },
      }));
    },

    autoArrangeWorkbench() {
      updateWorkbench((w) => ({
        arrangement: { ...w.arrangement, stems: autoArrange(w.arrangement.stems, flowerRegistry, { seed: Date.now() }) },
      }));
    },

    setSpin(spin) {
      updateWorkbench(() => ({ spin }));
    },

    setWrap(patch) {
      updateWorkbench((w) => ({ arrangement: { ...w.arrangement, wrap: { ...w.arrangement.wrap, ...patch } } }));
    },

    setWorkbenchText(patch) {
      updateWorkbench(() => patch);
    },

    resetWorkbench() {
      set({
        workbench: { arrangement: emptyArrangement(), selectedStemId: null, spin: 0, title: '', message: '' },
      });
    },

    loadIntoWorkbench(arrangement) {
      const copy = cloneArrangement(arrangement);
      const counts = new Map<string, SelectionItem>();
      for (const s of copy.stems) {
        const key = `${s.flowerId}/${s.colorId}`;
        const it = counts.get(key) ?? { flowerId: s.flowerId, colorId: s.colorId, quantity: 0 };
        it.quantity += 1;
        counts.set(key, it);
      }
      set({
        selection: [...counts.values()],
        workbench: { arrangement: copy, selectedStemId: null, spin: 0, title: '', message: '' },
      });
    },

    async finalizeWorkbench() {
      const { workbench, today } = get();
      if (!repo || workbench.arrangement.stems.length === 0) return null;
      set((s) => ({ workbench: { ...s.workbench, selectedStemId: null } }));
      const record = await repo.save(
        repo.newRecord({
          kind: 'created',
          dateKey: today,
          author: get().role === 'sender' ? 'sender' : 'recipient',
          arrangement: cloneArrangement(workbench.arrangement),
          title: workbench.title,
          message: workbench.message,
        }),
      );
      await capturePreview(record.id);
      playSound('save');
      get().resetWorkbench();
      get().clearSelection();
      await get().refreshRecords();
      set({ toast: 'Bouquet finished and added to the memory calendar.' });
      return record;
    },

    async sendGift(input) {
      if (!repo) return;
      const record = await scheduleGift(deps(), input);
      // Capture a preview if the gift came straight from the workbench.
      if (get().scene === 'workbench') await capturePreview(record.id);
      await get().refreshRecords();
      set({ toast: `Gift scheduled for ${input.dateKey}.` });
    },

    draftGift(dateKey, salt) {
      const g = generateDailyBouquet(dateKey, flowerRegistry, { salt });
      return { arrangement: g.arrangement, paletteId: g.paletteId };
    },

    async cancelGift(id) {
      await cancelGift(deps(), id);
      // If today's gift was cancelled, fall back to the generated bouquet.
      const daily = await getOrCreateDaily(get().today, deps());
      set({ dailyId: daily.id });
      await get().refreshRecords();
    },

    async toggleFavorite(id) {
      if (!repo) return;
      const r = get().records.find((x) => x.id === id);
      if (!r) return;
      await repo.setFavorite(id, !r.favorite);
      await get().refreshRecords();
    },

    async deleteRecord(id) {
      if (!repo) return;
      await repo.delete(id);
      set((s) => {
        const previews = { ...s.previews };
        delete previews[id];
        return { previews, viewerRecordId: s.viewerRecordId === id ? null : s.viewerRecordId };
      });
      await get().refreshRecords();
    },

    openRecord(id) {
      set({ viewerRecordId: id });
      set((s) => ({ workbench: { ...s.workbench, spin: 0 } }));
      if (get().scene !== 'viewer') get().goTo('viewer');
    },

    setCalendar(patch) {
      set((s) => ({ calendar: { ...s.calendar, ...patch } }));
    },
  };
});

export const selectDaily = (s: AppState) => s.records.find((r) => r.id === s.dailyId) ?? null;
