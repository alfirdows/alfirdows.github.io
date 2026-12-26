Database part of Halaqa (Supabase). `schema.sql` creates four tables and the functions the app calls.
The app encrypts every record on the device (AES-GCM, key from the teacher's code), so the tables hold unreadable text only.
Nobody can read the tables directly: row level security is on with no policies, and only the `halaqa_*` functions are open.
