// Notes API: read one note by name.
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const NOTES = path.join(process.cwd(), 'notes');

// GET /notes?name=<name>: returns the text of the note the caller names.
export async function readNote(name) {
  const file = path.join(NOTES, name);
  return readFile(file, 'utf8');
}
