FOUND src/notes.mjs:9 readNote joins the caller's name into the path without a check, so ../ in name reads files outside the notes folder.
