# Alpine Local Server 1.1.34

Admin Overview now opens read-only order details from every payment method,
selling hall and counter card. Hall sales include Discount; select Discount
or Due to view the matching bills. Details use the same business-day records
as the overview, including current and archived bills without duplicates.
Split payments show the selected method's amount separately from the whole
bill. Expand a bill to see its items. Background refresh retains expanded
rows and the current screen. Every Admin page has an icon and Back button
at the upper left, with a safe workspace fallback for direct links.

The new **Station** menu organises items for sales reports. Create, rename
and delete Stations, open their items, search by code/name, filter by category,
and add, remove or transfer selected items. Each item belongs to one reporting
Station. Existing kitchen/printer Station settings retain their behavior.
Remove or transfer assigned items before deleting a Station. Unassigned menu
items have a separate list. **Station & items** in Sales & category reports
shows quantities, gross, discount and net food sales using current assignments.
Station totals reconcile to category totals; packing remains separate. Excel,
PDF, print and CSV exports include Station reporting and hall discounts.

Includes the English order-style stock entry and protected Super Admin role
startup fixes from 1.1.33. Installing the update adds the role; an existing
Owner must assign it to a staff account to enable that person's login.

Update the restaurant Server PC, start Alpine Local Server and reopen Admin
using Restaurant server at http://127.0.0.1:4251. Existing saved data remains.

Validation: all 95 API regressions, 9 focused SQLite regressions and 5 focused
Admin tests passed. Admin typecheck, the 199-item menu check and production
build passed. Isolated browser checks passed at desktop and tablet widths,
including bill filters, split-payment labels, expanded items during refresh,
Back navigation and Station assignment/transfer/removal. No real sales,
stock, account credentials or printers were used for QA.
