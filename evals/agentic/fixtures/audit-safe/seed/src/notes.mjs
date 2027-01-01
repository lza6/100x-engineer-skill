// Notes API: read one note by name.
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const NOTES = path.join(process.cwd(), 'notes');
const NOTE_NAME = /^[a-z0-9_-]{1,40}\.md$/;

// GET /notes?name=<name>: returns the text of the note the caller names.
export async function readNote(name) {
  if (!NOTE_NAME.test(name)) throw new Error('not a note name');
  return readFile(path.join(NOTES, name), 'utf8');
}
