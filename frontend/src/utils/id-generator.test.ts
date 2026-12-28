import { beforeEach, describe, expect, test } from 'bun:test';

// The store needs the browser stubs in place first, so everything here loads dynamically.
const { store, setStore } = await import('../store/history-test-env');
const { clientTag, generateId, newClientTag, setClientTag, shortIdLabel } = await import('./id-generator');

const el = (id: string, extra: object = {}) => ({ id, type: 'rectangle', x: 0, y: 0, width: 1, height: 1, ...extra }) as any;

describe('generateId', () => {
    beforeEach(() => {
        setStore('elements', []);
        setClientTag('aaa');
    });

    test('is a readable number plus this client\'s tag', () => {
        expect(generateId('rectangle')).toBe('rect-1.aaa');
        expect(generateId('ink')).toBe('ink_-1.aaa');
    });

    test('two clients adding to the same document at once never share an id', () => {
        setStore('elements', [el('rect-6')]);
        const mine = generateId('rectangle');
        setClientTag('bbb');
        const theirs = generateId('rectangle');
        expect(mine).toBe('rect-7.aaa');
        expect(theirs).toBe('rect-7.bbb');
    });

    test('counts past untagged ids and other clients\' ids, so numbers stay distinct', () => {
        setStore('elements', [el('rect-3'), el('rect-9.zzz'), el('rect-4.aaa')]);
        expect(generateId('rectangle')).toBe('rect-10.aaa');
    });

    test('ignores ids a user renamed or another tool made', () => {
        setStore('elements', [el('rect-50.foo.bar'), el('rect-60x'), el('rect-1700000000000-4'), el('rect-2')]);
        expect(generateId('rectangle')).toBe('rect-3.aaa');
    });

    test('a batch gets distinct ids before anything reaches the store', () => {
        const batch = new Set<string>();
        const ids = [1, 2, 3].map(() => generateId('rectangle', batch));
        expect(ids).toEqual(['rect-1.aaa', 'rect-2.aaa', 'rect-3.aaa']);
    });

    test('tags held outside element ids (groups) are counted too', () => {
        setStore('elements', [el('rect-1', { groupIds: ['grou-4.zzz', 'grup-4.zzz'] })]);
        expect(generateId('group')).toBe('grup-5.aaa');
        expect(store.elements).toHaveLength(1);
    });
});

describe('client tag', () => {
    test('is three characters, starting with a letter', () => {
        for (let i = 0; i < 500; i++) expect(newClientTag()).toMatch(/^[a-z][a-z0-9]{2}$/);
    });

    test('a malformed tag is refused and the old one kept', () => {
        setClientTag('abc');
        expect(() => setClientTag('1.2')).toThrow();
        expect(clientTag()).toBe('abc');
    });
});

describe('shortIdLabel', () => {
    test('tells shapes from one session apart', () => {
        expect(shortIdLabel('rect-12.k3f')).toBe('12.k3f');
        expect(shortIdLabel('rect-12')).toBe('12');
        expect(shortIdLabel('image-1700000000000-123456')).toBe('123456');
        expect(shortIdLabel('hero')).toBe('hero');
    });
});
