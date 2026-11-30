/* Empty legacy tab containers are UI state, not unfinished orders. Keep every actual line, even if it needs validation. */
export function hasOrderDraft(value:unknown):boolean{
 if(!value||typeof value!=='object')return false;
 const draft=value as {kind?:string;channels?:unknown;items?:unknown};
 if(draft.kind==='order-tabs')return !!draft.channels&&typeof draft.channels==='object'&&Object.values(draft.channels).some(hasOrderDraft);
 return Array.isArray(draft.items)&&draft.items.length>0;
}
