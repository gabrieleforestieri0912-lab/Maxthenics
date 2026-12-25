-- Chiude le tabelle alla chiave pubblica del sito. Non cancella dati.
--
-- ORDINE OBBLIGATORIO, altrimenti login e chat smettono di funzionare:
--   1. Vercel > Settings > Environment Variables: SUPABASE_SECRET_KEY = chiave segreta (sb_secret_...)
--      presa da Supabase > Project Settings > API Keys
--   2. Redeploy, poi prova ad accedere al sito
--   3. Esegui questo file nello SQL Editor di Supabase

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;

-- Nessuna policy: le tabelle si leggono solo dal server, con la chiave segreta.
REVOKE ALL ON users, programs, chats FROM anon, authenticated;
