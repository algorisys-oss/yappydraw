import { describe, it, expect } from 'bun:test';
import { changeCase, changeCaseSpans, caseText } from './text-case';

describe('changeCase', () => {
    it('UPPERCASE, lowercase and tOGGLE', () => {
        expect(changeCase('Hello World 42', 'upper')).toBe('HELLO WORLD 42');
        expect(changeCase('Hello World 42', 'lower')).toBe('hello world 42');
        expect(changeCase('Hello World', 'toggle')).toBe('hELLO wORLD');
    });

    it('Title Case capitalises each word, and keeps apostrophes inside the word', () => {
        expect(changeCase("the QUICK brown fox's den-door", 'title')).toBe("The Quick Brown Fox's Den-Door");
        expect(changeCase('don’t stop', 'title')).toBe('Don’t Stop');
    });

    it('Sentence case: after . ! ? and a space, after a line break, and at the start', () => {
        expect(changeCase('HELLO THERE. HOW ARE YOU? FINE!\nNEXT LINE', 'sentence'))
            .toBe('Hello there. How are you? Fine!\nNext line');
        expect(changeCase('"STOP." SHE SAID. E.G. THIS', 'sentence')).toBe('"Stop." She said. E.g. This');
    });

    it('takes the text before it into account (part of a text)', () => {
        expect(changeCase('WORLD', 'title', 'hello ')).toBe('World');
        expect(changeCase('WORLD', 'title', 'hello')).toBe('world');            // mid-word
        expect(changeCase('NEXT ONE', 'sentence', 'Done. ')).toBe('Next one');
        expect(changeCase('NEXT ONE', 'sentence', 'and the ')).toBe('next one');
    });

    it('keeps the length: characters whose other case is longer stay as they are', () => {
        for (const mode of ['upper', 'lower', 'title', 'sentence', 'toggle'] as const) {
            for (const s of ['straße', 'İstanbul', 'ŉ x', 'emoji 🎉 ok', 'ǅungla']) {
                expect(changeCase(s, mode)).toHaveLength(s.length);
            }
        }
        expect(changeCase('straße', 'upper')).toBe('STRAßE');
    });
});

describe('changeCaseSpans', () => {
    it('changes the case across spans as one text and keeps each span\'s formatting', () => {
        const spans = [{ text: 'HELLO ', bold: true }, { text: 'THERE. ', color: '#f00' }, { text: 'BYE' }];
        const out = changeCaseSpans(spans, 'sentence');
        expect(out).toEqual([{ text: 'Hello ', bold: true }, { text: 'there. ', color: '#f00' }, { text: 'Bye' }]);
        expect(spans[0].text).toBe('HELLO ');                                   // input untouched
    });
});

describe('caseText (All Caps)', () => {
    it('upper-cases only when the element has allCaps', () => {
        expect(caseText({ allCaps: true }, 'Hi there')).toBe('HI THERE');
        expect(caseText({}, 'Hi there')).toBe('Hi there');
        expect(caseText(null, 'Hi')).toBe('Hi');
    });
});
