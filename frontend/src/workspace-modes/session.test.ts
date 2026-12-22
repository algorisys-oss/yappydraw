/**
 * Workspace modes — the registry and the session that switches between them.
 *
 * What matters, none of which is visible from a screenshot:
 *   1. Freeform (today's Yappy) is the default, and an unknown id cannot strand you elsewhere.
 *   2. Each mode REMEMBERS ITS OWN LAYOUT. Going to Pro Vector and back must hand you the
 *      exact dock layout you left, and tweaks made inside Pro Vector must survive a round trip.
 *   3. A workspace is never part of the drawing: the saved document is the same in any mode.
 */
import { describe, it, expect, mock, beforeEach } from "bun:test";

mock.module("../components/toast", () => ({ showToast: () => { } }));

const memStore: Record<string, string> = {};
global.window = {
    innerWidth: 1280, innerHeight: 800,
    addEventListener: () => { }, removeEventListener: () => { },
} as any;
global.localStorage = {
    getItem: (k: string) => (k in memStore ? memStore[k] : null),
    setItem: (k: string, v: string) => { memStore[k] = v; },
    removeItem: (k: string) => { delete memStore[k]; },
} as any;
global.crypto = { randomUUID: () => "uuid-" + Math.random() } as any;
const rootData: Record<string, string> = {};
global.document = {
    documentElement: {
        setAttribute: () => { }, classList: { add: () => { }, remove: () => { } },
        dataset: rootData,
    },
} as any;

const { store, setStore, toggleRulers } = await import("../store/app-store");
const {
    dockLayout, dockPanel, hidePanel, panelState, replaceDockLayout,
    isZoneTabbed, canZoneTab, setZoneTabbed, activeTabId, setActiveTab, snapshotDockLayout,
} = await import("../store/dock-layout");
const { buildSlideDocument } = await import("../utils/document-io");
const { registerWorkspaceMode, listWorkspaceModes, getWorkspaceMode, DEFAULT_WORKSPACE_MODE } = await import("./registry");
const { proVectorMode } = await import("./pro-vector/mode");
const session = await import("./session");

registerWorkspaceMode(proVectorMode);

const freeformLayout = () => {
    replaceDockLayout({ panels: { history: { mode: 'docked', zone: 'left', order: 0 } }, leftWidth: 260, rightWidth: 320 });
    toggleRulers(false);
};

beforeEach(() => {
    for (const k of Object.keys(memStore)) delete memStore[k];
    session.__resetWorkspaceSessionForTests();
    freeformLayout();
});

describe("workspace registry", () => {
    it("lists Freeform first, then the registered modes", () => {
        const ids = listWorkspaceModes().map(m => m.id);
        expect(ids[0]).toBe(DEFAULT_WORKSPACE_MODE);
        expect(ids).toContain("pro-vector");
    });

    it("re-registering an id replaces it instead of listing it twice", () => {
        registerWorkspaceMode({ ...proVectorMode, label: "Pro Vector (again)" });
        expect(listWorkspaceModes().filter(m => m.id === "pro-vector").length).toBe(1);
        expect(getWorkspaceMode("pro-vector")!.label).toBe("Pro Vector (again)");
        registerWorkspaceMode(proVectorMode);
    });
});

describe("workspace session", () => {
    it("starts in Freeform", () => {
        expect(session.activeWorkspaceMode()).toBe("freeform");
        expect(session.workspaceHides("quickToolbar")).toBe(false);
        expect(session.workspaceInsets().bottom).toBe(0);
    });

    it("refuses an unknown mode and stays where it was", () => {
        const r = session.setWorkspaceMode("nope");
        expect(typeof r).toBe("string");
        expect(session.activeWorkspaceMode()).toBe("freeform");
    });

    it("entering Pro Vector docks its panels, turns rulers on and suppresses the quick toolbar", () => {
        expect(session.setWorkspaceMode("pro-vector")).toBe(true);
        expect(session.activeWorkspaceMode()).toBe("pro-vector");
        expect(panelState("properties")).toMatchObject({ mode: "docked", zone: "right" });
        expect(panelState("layers")).toMatchObject({ mode: "docked", zone: "right" });
        expect(panelState("align")).toMatchObject({ mode: "docked", zone: "right" });
        // Panels the mode doesn't list are not carried over from Freeform.
        expect(panelState("history").mode).toBe("hidden");
        expect(store.showRulers).toBe(true);
        expect(session.workspaceHides("quickToolbar")).toBe(true);
        expect(session.workspaceInsets().bottom).toBeGreaterThan(0);
        expect(rootData.workspace).toBe("pro-vector");
    });

    it("going back to Freeform restores exactly the layout you left", () => {
        const before = JSON.stringify(dockLayout);
        session.setWorkspaceMode("pro-vector");
        session.setWorkspaceMode("freeform");
        expect(JSON.stringify(dockLayout)).toBe(before);
        expect(store.showRulers).toBe(false);
        expect(rootData.workspace).toBe("freeform");
    });

    it("remembers tweaks made inside Pro Vector across a round trip", () => {
        session.setWorkspaceMode("pro-vector");
        hidePanel("align");
        dockPanel("history", "left", 0);
        session.setWorkspaceMode("freeform");
        session.setWorkspaceMode("pro-vector");
        expect(panelState("align").mode).toBe("hidden");
        expect(panelState("history")).toMatchObject({ mode: "docked", zone: "left" });
    });

    it("reset puts the active mode back to its default layout", () => {
        session.setWorkspaceMode("pro-vector");
        hidePanel("properties");
        toggleRulers(false);
        session.resetWorkspaceLayout();
        expect(panelState("properties").mode).toBe("docked");
        expect(store.showRulers).toBe(true);
    });

    it("switching to the mode you're in changes nothing", () => {
        session.setWorkspaceMode("pro-vector");
        hidePanel("align");
        expect(session.setWorkspaceMode("pro-vector")).toBe(true);
        expect(panelState("align").mode).toBe("hidden");
    });

    it("persists the active mode, and init restores it", () => {
        session.setWorkspaceMode("pro-vector");
        expect(memStore["yappy.workspaceMode"]).toBe("pro-vector");
        session.__resetWorkspaceSessionForTests({ keepStorage: true });
        expect(session.activeWorkspaceMode()).toBe("freeform");
        session.initWorkspaceMode();
        expect(session.activeWorkspaceMode()).toBe("pro-vector");
    });

    it("init falls back to Freeform for a saved id that no longer exists", () => {
        memStore["yappy.workspaceMode"] = "retired-mode";
        session.initWorkspaceMode();
        expect(session.activeWorkspaceMode()).toBe("freeform");
    });

    it("survives corrupt saved layouts", () => {
        memStore["yappy.workspaceLayouts"] = "{not json";
        expect(session.setWorkspaceMode("pro-vector")).toBe(true);
        expect(panelState("properties").mode).toBe("docked");
    });

    it("never touches the saved document", () => {
        const strip = (d: any) => JSON.stringify({ ...d, updatedAt: 0, createdAt: 0, metadata: undefined });
        const before = strip(buildSlideDocument("t"));
        session.setWorkspaceMode("pro-vector");
        const during = strip(buildSlideDocument("t"));
        expect(during).toBe(before);
        expect(during.toLowerCase()).not.toContain("workspace");
    });
});

const key = (code: string, mods: Partial<{ shiftKey: boolean; altKey: boolean; ctrlKey: boolean; metaKey: boolean }> = {}) =>
    ({ code, shiftKey: false, altKey: false, ctrlKey: false, metaKey: false, ...mods });

describe("workspace minimum width", () => {
    const setWidth = (w: number) => { (global.window as any).innerWidth = w; };
    const restore = () => setWidth(1280);

    it("Pro Vector needs 1024px; Freeform fits anything", () => {
        expect(session.workspaceFitsScreen(proVectorMode, 1023)).toBe(false);
        expect(session.workspaceFitsScreen(proVectorMode, 1024)).toBe(true);
        expect(session.workspaceFitsScreen(getWorkspaceMode(DEFAULT_WORKSPACE_MODE), 320)).toBe(true);
    });

    it("refuses Pro Vector in a narrow window, with a reason, and stays put", () => {
        setWidth(800);
        try {
            const r = session.setWorkspaceMode("pro-vector");
            expect(typeof r).toBe("string");
            expect(String(r)).toContain("1024");
            expect(session.activeWorkspaceMode()).toBe(DEFAULT_WORKSPACE_MODE);
        } finally { restore(); }
    });

    it("a window that narrows falls back to Freeform, then brings Pro Vector back", () => {
        session.setWorkspaceMode("pro-vector");
        const pvDock = JSON.stringify(snapshotDockLayout());
        expect(session.fitWorkspaceToScreen(800)).toBe("fell-back");
        expect(session.activeWorkspaceMode()).toBe(DEFAULT_WORKSPACE_MODE);
        expect(session.suspendedWorkspaceMode()).toBe("pro-vector");
        expect(session.fitWorkspaceToScreen(900)).toBe(null);
        expect(session.fitWorkspaceToScreen(1280)).toBe("restored");
        expect(session.activeWorkspaceMode()).toBe("pro-vector");
        expect(JSON.stringify(snapshotDockLayout())).toBe(pvDock);
        expect(session.suspendedWorkspaceMode()).toBe(null);
    });

    it("a deliberate switch while narrow cancels the comeback", () => {
        session.setWorkspaceMode("pro-vector");
        session.fitWorkspaceToScreen(800);
        session.setWorkspaceMode(DEFAULT_WORKSPACE_MODE);
        expect(session.suspendedWorkspaceMode()).toBe(null);
        expect(session.fitWorkspaceToScreen(1280)).toBe(null);
        expect(session.activeWorkspaceMode()).toBe(DEFAULT_WORKSPACE_MODE);
    });

    it("init in a narrow window starts in Freeform but keeps Pro Vector's layout for later", () => {
        session.setWorkspaceMode("pro-vector");
        const pvDock = JSON.stringify(snapshotDockLayout());
        session.__resetWorkspaceSessionForTests({ keepStorage: true });
        // The page reloads showing Pro Vector's persisted dock, as a real reload would.
        memStore["yappy.workspaceMode"] = "pro-vector";
        setWidth(700);
        try {
            session.initWorkspaceMode();
            expect(session.activeWorkspaceMode()).toBe(DEFAULT_WORKSPACE_MODE);
        } finally { restore(); }
        expect(session.fitWorkspaceToScreen(1280)).toBe("restored");
        expect(JSON.stringify(snapshotDockLayout())).toBe(pvDock);
    });
});

describe("workspace keymap", () => {
    const box = (id: string, x: number) => ({
        id, type: "rectangle", layerId: "layer-1", x, y: 0, width: 100, height: 40,
        angle: 0, seed: 1, strokeColor: "#000", backgroundColor: "transparent",
    });
    const el = (id: string) => store.elements.find(e => e.id === id)!;

    beforeEach(() => {
        setStore("elements", [box("a", 0), box("b", 200)] as any);
        setStore("selection", ["a"]);
        setStore("docType", "infinite" as any);
        setStore("animTimeline", null as any);
        setStore("appMode", "design" as any);
    });

    it("Freeform has no mode keys, so the shell keeps every key", () => {
        expect(session.handleWorkspaceKey(key("BracketRight"))).toBe(false);
        expect(el("a").angle).toBe(0);
    });

    it("matches modifiers exactly: Alt+[ and Shift+. keep the shell's meaning", () => {
        session.setWorkspaceMode("pro-vector");
        expect(session.workspaceKeyBinding(key("BracketLeft", { altKey: true }))).toBeUndefined();
        expect(session.workspaceKeyBinding(key("Period", { shiftKey: true }))).toBeUndefined();
        expect(session.workspaceKeyBinding(key("BracketLeft", { ctrlKey: true }))).toBeUndefined();
        expect(session.workspaceKeyBinding(key("BracketLeft"))?.keys).toBe("[");
    });

    it("] turns the selection 15° clockwise, [ back, as one undo step each", () => {
        session.setWorkspaceMode("pro-vector");
        expect(session.handleWorkspaceKey(key("BracketRight"))).toBe(true);
        expect(el("a").angle).toBeCloseTo(Math.PI / 12);
        expect(session.handleWorkspaceKey(key("BracketLeft"))).toBe(true);
        expect(el("a").angle).toBeCloseTo(0);
    });

    it(". grows and , shrinks the selection by 2px about its centre", () => {
        session.setWorkspaceMode("pro-vector");
        session.handleWorkspaceKey(key("Period"));
        expect(el("a").width).toBeCloseTo(102);
        expect(el("a").height).toBeCloseTo(40.8);
        expect(el("a").x).toBeCloseTo(-1);
        session.handleWorkspaceKey(key("Comma"));
        expect(el("a").width).toBeCloseTo(100);
    });

    it("Home / End reorder the selection when something is selected", () => {
        session.setWorkspaceMode("pro-vector");
        expect(session.handleWorkspaceKey(key("Home"))).toBe(true);
        expect(store.elements[store.elements.length - 1].id).toBe("a");
        expect(session.handleWorkspaceKey(key("End"))).toBe(true);
        expect(store.elements[0].id).toBe("a");
    });

    it("declines with nothing selected, so Home still goes to the first slide", () => {
        session.setWorkspaceMode("pro-vector");
        setStore("selection", []);
        for (const c of ["BracketLeft", "Comma", "Home", "End", "PageUp", "PageDown"]) {
            expect(session.handleWorkspaceKey(key(c))).toBe(false);
        }
    });

    it("leaves , . Home End to an animation timeline", () => {
        session.setWorkspaceMode("pro-vector");
        setStore("docType", "animation" as any);
        setStore("animTimeline", { frameCount: 10, layers: [] } as any);
        for (const c of ["Comma", "Period", "Home", "End"]) expect(session.handleWorkspaceKey(key(c))).toBe(false);
        expect(el("a").width).toBe(100);
        // [ and ] are free in animation documents too.
        expect(session.handleWorkspaceKey(key("BracketRight"))).toBe(true);
    });

    it("declines during a presentation", () => {
        session.setWorkspaceMode("pro-vector");
        setStore("appMode", "presentation" as any);
        expect(session.handleWorkspaceKey(key("PageDown"))).toBe(false);
    });
});

describe("tabbed dock zones", () => {
    it("Freeform's dock stays a plain stack with no tabs toggle", () => {
        expect(isZoneTabbed("left")).toBe(false);
        expect(canZoneTab("left")).toBe(false);
        expect(canZoneTab("right")).toBe(false);
    });

    it("Pro Vector starts with its right zone as tabs, Properties showing", () => {
        session.setWorkspaceMode("pro-vector");
        expect(isZoneTabbed("right")).toBe(true);
        expect(dockLayout.rightWidth).toBe(480);
        // The left zone keeps Freeform's width.
        expect(dockLayout.leftWidth).toBe(260);
        expect(activeTabId("right")).toBe("properties");
    });

    it("the chosen tab falls back to the first panel once it is closed", () => {
        session.setWorkspaceMode("pro-vector");
        setActiveTab("right", "layers");
        expect(activeTabId("right")).toBe("layers");
        hidePanel("layers");
        expect(activeTabId("right")).toBe("properties");
    });

    it("docking a panel into a tabbed zone brings its tab to the front", () => {
        session.setWorkspaceMode("pro-vector");
        dockPanel("history", "right");
        expect(activeTabId("right")).toBe("history");
    });

    it("stacking is remembered per workspace, and leaves the tabs toggle available", () => {
        session.setWorkspaceMode("pro-vector");
        setZoneTabbed("right", false);
        setActiveTab("right", "align");
        session.setWorkspaceMode("freeform");
        expect(dockLayout.tabbed).toBeUndefined();
        expect(dockLayout.activeTab).toBeUndefined();
        session.setWorkspaceMode("pro-vector");
        expect(isZoneTabbed("right")).toBe(false);
        expect(canZoneTab("right")).toBe(true);
        expect(dockLayout.activeTab?.right).toBe("align");
    });

    it("reset puts the tabs back", () => {
        session.setWorkspaceMode("pro-vector");
        setZoneTabbed("right", false);
        session.resetWorkspaceLayout();
        expect(isZoneTabbed("right")).toBe(true);
    });

    it("ignores malformed tab entries in a saved layout", () => {
        replaceDockLayout({
            ...snapshotDockLayout(),
            tabbed: { right: "yes", left: true } as any,
            activeTab: { right: 42 } as any,
        });
        expect(dockLayout.tabbed).toEqual({ left: true });
        expect(dockLayout.activeTab).toBeUndefined();
    });
});

describe("align measure follows the mode", () => {
    it("measures the on-screen box in Pro Vector and the frame again in Freeform", async () => {
        const { alignBoxOf } = await import("../utils/alignment");
        const turned = { id: 't', type: 'rectangle', x: 0, y: 0, width: 100, height: 100, angle: Math.PI / 4 } as any;
        expect(alignBoxOf(turned).width).toBe(100);
        session.setWorkspaceMode("pro-vector");
        expect(alignBoxOf(turned).width).toBeCloseTo(100 * Math.SQRT2, 6);
        session.setWorkspaceMode("freeform");
        expect(alignBoxOf(turned).width).toBe(100);
    });
});

describe("preview bounds reach align", () => {
    it("Pro Vector's align measure counts the stroke only while preview bounds are on", async () => {
        const { alignBoxOf } = await import("../utils/alignment");
        const { setPreviewBounds } = await import("./pro-vector/preview-bounds");
        const r = { id: 'r', type: 'rectangle', x: 0, y: 0, width: 100, height: 50, angle: 0, strokeColor: '#000', strokeWidth: 10 } as any;
        session.setWorkspaceMode("pro-vector");
        expect(alignBoxOf(r).width).toBe(100);
        setPreviewBounds(true);
        try {
            expect(alignBoxOf(r)).toEqual({ x: -5, y: -5, width: 110, height: 60 });
            expect(memStore['yappy.pv.previewBounds']).toBe('1');
            session.setWorkspaceMode("freeform");
            expect(alignBoxOf(r).width).toBe(100); // Freeform never counts it
        } finally { setPreviewBounds(false); }
    });
});

describe("text defaults per mode (Pro Vector starts as TraceDraw does: sans-serif, 24 pt = 32 px)", () => {
    const { updateDefaultStyles, resetDefaultStyles } = await_import_store();
    const font = () => [store.defaultElementStyles.fontFamily, store.defaultElementStyles.fontSize];
    const start = (family = 'hand-drawn', size = 28) => updateDefaultStyles({ fontFamily: family as any, fontSize: size });

    it("Pro Vector gives new text Inter 32; Freeform gets its own font back", () => {
        start();
        expect(session.setWorkspaceMode("pro-vector")).toBe(true);
        expect(font()).toEqual(["sans-serif", 32]);
        session.setWorkspaceMode(DEFAULT_WORKSPACE_MODE);
        expect(font()).toEqual(["hand-drawn", 28]);
    });

    it("each mode remembers the font chosen in it", () => {
        start('serif', 40);                                   // the user's own Freeform font
        session.setWorkspaceMode("pro-vector");
        expect(font()).toEqual(["sans-serif", 32]);
        updateDefaultStyles({ fontFamily: 'monospace' as any, fontSize: 20 });
        session.setWorkspaceMode(DEFAULT_WORKSPACE_MODE);
        expect(font()).toEqual(["serif", 40]);
        session.setWorkspaceMode("pro-vector");
        expect(font()).toEqual(["monospace", 20]);
    });

    it("opening straight into Pro Vector the first time applies its font and keeps Freeform's", () => {
        start('serif', 40);
        memStore["yappy.workspaceMode"] = "pro-vector";       // session.ts MODE_KEY
        session.initWorkspaceMode();
        expect(session.activeWorkspaceMode()).toBe("pro-vector");
        expect(font()).toEqual(["sans-serif", 32]);
        session.setWorkspaceMode(DEFAULT_WORKSPACE_MODE);
        expect(font()).toEqual(["serif", 40]);
    });

    it("Reset to defaults in Pro Vector resets to Pro Vector's font", () => {
        start();
        session.setWorkspaceMode("pro-vector");
        updateDefaultStyles({ fontFamily: 'monospace' as any, fontSize: 20 });
        resetDefaultStyles();
        expect(font()).toEqual(["sans-serif", 32]);
        session.setWorkspaceMode(DEFAULT_WORKSPACE_MODE);
        resetDefaultStyles();
        expect(font()).toEqual(["hand-drawn", 28]);
    });
});

function await_import_store() {
    // Same module instance the session uses (imported at the top of this file).
    return require("../store/app-store") as typeof import("../store/app-store");
}
