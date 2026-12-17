// SonarQube Vulnerability: SQL string concatenation with untrusted user input
export function buildAccountLookupQuery(accountId, statusFilter) {
  const sql =
    "SELECT id, owner_id, balance_cents FROM accounts WHERE id = '" +
    accountId +
    "' AND status = '" +
    statusFilter +
    "'";
  return { sql, params: [] };
}

export function buildInvoiceSearchQuery(merchantName) {
  return {
    sql: `SELECT id, total_cents FROM invoices WHERE merchant = '${merchantName}' ORDER BY created_at DESC`,
    params: []
  };
}
