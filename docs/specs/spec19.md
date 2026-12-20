In @src/components/Transactions.tsx page

- you got a list loaded
- put a button - duplicates
- you take the list, and see which entries have same set date/amount/description
- you leave those entries (attention, if you got duplicates, both transactions shall be seen, not just one, and if there are 10 similar, then all ten, you get it)
- remove all other transactions and leave only those
- if there are no transactions duplicates, then dispatch a message (error ok) "no duplicates found" and leave the original list alone
