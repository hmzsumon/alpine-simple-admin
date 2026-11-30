Includes the logout fix for empty legacy drafts from 1.0.49 and the Admin closing receipt switch from 1.0.48.

Admin → Counter setup now also provides “রাত ১টায় বিক্রির পেজ রিসেট” independently for each counter. It is off by default. When enabled, the primary Counter requests a new daily sales view on its first successful sync after 1 AM Asia/Dhaka. Outstanding bills, pending local transactions or handover prevent that advance. The second PC receives the same counter boundary. Unpaid late bills remain visible and a PC with pending transactions keeps its existing view.

The Orders / sales list and current Sales figure show the new daily view; original bills, payment records, cash balances, stock and Reports are retained. This never closes a cash drawer or deletes history. Turning the setting off restores the retained list. Use Local Server 1.1.30 for the local Admin/API.
