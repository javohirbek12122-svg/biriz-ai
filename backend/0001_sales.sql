CREATE TABLE catalogues (
 code TEXT PRIMARY KEY NOT NULL,
 owner TEXT NOT NULL REFERENCES ledger(owner),
 brand TEXT NOT NULL,
 items TEXT NOT NULL,
 created INTEGER NOT NULL,
 expires INTEGER NOT NULL,
 closed INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX catalogue_owner ON catalogues(owner,created);
--> statement-breakpoint
CREATE TABLE enquiries (
 id TEXT PRIMARY KEY NOT NULL,
 receipt TEXT NOT NULL UNIQUE,
 owner TEXT NOT NULL REFERENCES ledger(owner),
 catalogue TEXT NOT NULL REFERENCES catalogues(code),
 created INTEGER NOT NULL,
 client TEXT NOT NULL,
 contact TEXT NOT NULL,
 message TEXT NOT NULL,
 items TEXT NOT NULL,
 state TEXT NOT NULL DEFAULT 'new' CHECK (state IN ('new','accepted','declined')),
 reply TEXT NOT NULL DEFAULT '',
 drafts TEXT NOT NULL DEFAULT '[]',
 handled INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX enquiry_owner ON enquiries(owner,created);
--> statement-breakpoint
CREATE INDEX enquiry_catalogue ON enquiries(catalogue,created);
