CREATE TABLE ledger (
  owner TEXT PRIMARY KEY NOT NULL,
  revision INTEGER NOT NULL CHECK (revision > 0),
  token TEXT NOT NULL,
  updated INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE ledger_chunks (
  owner TEXT NOT NULL,
  position INTEGER NOT NULL,
  part TEXT NOT NULL,
  PRIMARY KEY(owner,position),
  FOREIGN KEY(owner) REFERENCES ledger(owner) ON DELETE CASCADE
);
