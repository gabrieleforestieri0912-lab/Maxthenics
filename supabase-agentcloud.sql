-- Collegamento tra Maxthenics e AgentCloud. Aggiunge una tabella, non tocca dati esistenti. Si può rieseguire.
-- Da eseguire nello SQL Editor di Supabase: finché manca, il sito non mostra il collegamento.

CREATE TABLE IF NOT EXISTS agentcloud_links (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  -- Maxthenics -> AgentCloud: chiave dell'utente, cifrata (AES-256-GCM)
  key_encrypted TEXT,
  account_email TEXT,
  -- AgentCloud -> Maxthenics: consenso attivo. Tolto questo id, i token emessi non valgono più
  grant_id UUID
);

-- Nessuna policy: si legge solo dal server, con la chiave segreta.
ALTER TABLE agentcloud_links ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON agentcloud_links FROM anon, authenticated;
