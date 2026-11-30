Adds the optional 1 AM daily sales page reset to the per-counter Admin controls, alongside closing receipt printing from 1.1.29.

After 1 AM Asia/Dhaka, an updated primary Counter advances its counter's sales page only after a successful sync and settled bills. The API verifies the primary reservation and exact financial sequence before saving the view boundary. The second Counter receives that same setting. An outstanding bill or pending handover keeps the previous view; later unpaid bills remain accessible.

Only the sales page view changes. Bills, reports, cash, stock, payments, offline commands and cashier responsibilities are retained. No financial day is closed and no data is deleted. This feature defaults off and can be enabled or disabled separately in Admin → Counter setup. Counter 1.0.50 also fixes empty legacy drafts blocking logout.

Stock adds an explicit audited reset of current balances to zero. The Admin must review current balances, enter a reason and confirm. Exact retries do not apply the adjustment twice; stale balances require a fresh review. Stock history, recipes, previous closings and sales remain intact. Reset adjustments are shown separately from waste, and new sales continue consuming stock normally.

Current and saved closing stock reports can be printed on A4 at any time with item codes, units and quantities. Night closing also offers optional A4 printing after a successful save. The printout captures a stable copy of the confirmed report and includes signature lines.
