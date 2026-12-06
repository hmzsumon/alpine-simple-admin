# Alpine Local Server 1.1.33

Stock entry now follows the order-entry layout: search by item code or name,
choose a stock group, enter a quantity and click **Add to list**. Review,
change or remove quantities, then click **Save stock**. The form stays open
and displays the confirmed additions below it. The stock entry screen and
saved-addition labels use English.

Repeated additions combine into one group quantity. Opening stock replaces
the selected group's opening quantity. Category changes keep the entered
list. Shared menu codes remain separate stock groups, so recipes do not
accidentally duplicate stock. Existing half-based units, negative balances,
sales, recipes and saved-request retry protection retain their behavior.
Background refresh retains the selected item, quantity and focus.

The protected **Super Admin** role is now installed when the local server
starts, including existing databases after an update. It appears immediately
after Owner in the role list. It has full Owner access. Installing the update
adds the role; create a staff account and assign the role to enable a new login.
The role page explains when an older connected server does not provide it.

Validation: 92 API tests and 10 focused Admin tests passed, together with Admin
typecheck, production build and the 199-item menu check. Isolated browser
checks passed for search, category changes, duplicate quantities, removal,
confirmation, saved additions, opening quantities and quiet refresh at desktop
and narrow widths. No real stock, sales or printer was used for testing.
