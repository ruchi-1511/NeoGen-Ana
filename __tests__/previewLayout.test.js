import { packRows } from '../src/screens/procedure/preview/PreviewSection';

const ROOM = 300;

describe('Preview line packing', () => {
  test('short fields share a line, at most three', () => {
    const rows = [
      ['Age', '45'],
      ['Weight', '72'],
      ['Height', '172'],
      ['Gender', 'Male'],
    ];
    const lines = packRows(rows, ROOM);
    expect(lines.map(line => line.length)).toEqual([3, 1]);
  });

  test('a long label or value gets a line of its own', () => {
    const rows = [
      ['Age', '45'],
      ['Name of Procedure', 'Laparoscopic cholecystectomy'],
      ['Weight', '72'],
    ];
    expect(packRows(rows, ROOM).map(line => line.length)).toEqual([1, 1, 1]);
  });

  test('every row is placed exactly once and in order', () => {
    const rows = Array.from({ length: 11 }, (_, i) => [`Field ${i}`, `${i}`]);
    const flat = packRows(rows, ROOM).flat();
    expect(flat).toEqual(rows);
  });

  test('a line never holds fields that cannot fit one column', () => {
    const rows = [
      ['Department', 'General Surgery'],
      ['Ward', 'Ward 3'],
      ['Anesthesiologist', 'Dr. Suriya'],
    ];
    const lines = packRows(rows, ROOM);
    expect(lines.every(line => line.length <= 2)).toBe(true);
  });
});
