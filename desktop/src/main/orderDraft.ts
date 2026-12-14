/* Empty legacy tab containers are UI state, not unfinished orders. Keep every actual line, even if it needs validation. */
export function hasOrderDraft(value:unknown):boolean{
 if(!value||typeof value!=='object')return false;
 const draft=value as {kind?:string;channels?:unknown;items?:unknown};
 if(draft.kind==='order-tabs')return !!draft.channels&&typeof draft.channels==='object'&&Object.values(draft.channels).some(hasOrderDraft);
 return Array.isArray(draft.items)&&draft.items.length>0;
}

// A delayed renderer autosave must not resurrect an entry already committed as a bill.
export function containsCompletedEntry(value:any,completed:Record<string,string>):boolean{
 if(!value||typeof value!=='object')return false;
 if(typeof value.entryId==='string'&&completed[value.entryId])return true;
 return value.kind==='order-tabs'&&!!value.channels&&Object.values(value.channels).some(draft=>containsCompletedEntry(draft,completed));
}
