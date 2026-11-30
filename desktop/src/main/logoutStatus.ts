import type {Snapshot} from '../../shared/desktop/contracts';
import {hasOrderDraft} from './orderDraft';
export type LogoutIssue={code:string;title:string;detail:string;action:'retry'|'sync'|'saved'|'settings'|'login'};
export type LogoutStatus={blocked:boolean;issues:LogoutIssue[];notes:string[];operatorLock:boolean};
export type LogoutLocal={snapshot?:Snapshot;pending:number;error?:string;assistantIntent?:unknown;kitchenPending?:number;draft?:unknown;workspaces?:{id:string;items?:number}[];prints:{status:string}[];settings:{pendingTransfer?:unknown;pendingHandover?:unknown}};
export type LogoutRuntime={syncing?:boolean;writing?:boolean;queuedWrites?:number;draftWrites?:number;printing?:boolean;pumping?:boolean;online:boolean;operator?:boolean;hasCounter?:boolean;locked?:boolean;demo?:boolean};
/* QX: explain every blocker without weakening the custody, outbox or printing guards. */
export function logoutStatus(local:LogoutLocal,runtime:LogoutRuntime):LogoutStatus{
 const issues:LogoutIssue[]=[],notes:string[]=[];const add=(code:string,title:string,detail:string,action:LogoutIssue['action'])=>issues.push({code,title,detail,action});
 if(runtime.demo)return {blocked:false,issues,notes:['ডেমো বন্ধ হবে; রেস্টুরেন্টের কোনো তথ্য বদলাবে না।'],operatorLock:false};
 if(runtime.locked)add('locked','সেশন লক করা আছে','মূল কাউন্টারে লগইন করে আবার চেষ্টা করুন।','login');
 if(runtime.writing||runtime.queuedWrites||runtime.draftWrites)add('saving','অর্ডার বা ড্রাফট সেভ হচ্ছে','সেভ শেষ হওয়া পর্যন্ত কয়েক মুহূর্ত অপেক্ষা করে আবার চেষ্টা করুন।','retry');
 if(runtime.printing||runtime.pumping)add('printing','প্রিন্টের কাজ চলছে','বর্তমান কপি প্রিন্টারে পাঠানো শেষ হলে আবার চেষ্টা করুন।','retry');
 if(runtime.operator){notes.push('এটি আপনার লগইন স্ক্রিন লক করবে। দায়িত্বপ্রাপ্ত ক্যাশিয়ারের কাউন্টার, সেভড অর্ডার ও সিঙ্ক বাকি কাজ এই PC-তে থাকবে।');return {blocked:issues.length>0,issues,notes,operatorLock:true};}
 if(runtime.syncing)add('syncing','সিঙ্ক চলছে','বর্তমান সিঙ্ক শেষ হলে আবার চেষ্টা করুন।','retry');
 if(local.assistantIntent)add('request','একটি পাঠানো অর্ডারের ফল নিশ্চিত করা বাকি','সার্ভারে সংযোগ দিয়ে Retry / refresh করুন। অর্ডার কনফার্ম হয়েছে কি না যাচাই ছাড়া মুছে ফেলা নিরাপদ নয়।','sync');
 if(local.pending)add('pending',local.pending+'টি লেনদেন সিঙ্ক বাকি','Sync now চাপুন।'+(local.error?' শেষ বাধা: '+local.error:' সার্ভার এগুলো গ্রহণ করলে লগআউট করা যাবে।'),'sync');
 if(local.kitchenPending)add('kitchen',local.kitchenPending+'টি কিচেন স্লিপ সিঙ্ক বাকি','সার্ভারে সংযোগ দিয়ে Sync now চাপুন।','sync');
 const drafts=(hasOrderDraft(local.draft)?1:0)+(local.workspaces?.filter(w=>w.items===undefined||w.items>0).length||0);if(drafts)add('drafts',drafts+'টি খোলা অর্ডারের ড্রাফট আছে','সেভড অর্ডার পেজে মূল উইন্ডো ও অন্য উইন্ডোর অসম্পূর্ণ অর্ডার দেখুন। কনফার্ম করুন, Ctrl+S দিয়ে রেখে দিন অথবা Clear draft করুন।','saved');
 const queued=local.prints.filter(p=>p.status==='queued').length,submitting=local.prints.filter(p=>p.status==='submitting').length,review=local.prints.filter(p=>['failed','uncertain'].includes(p.status)).length;
 if(queued||submitting||review)add('prints','প্রিন্ট কিউ শেষ হয়নি','অপেক্ষায় '+queued+'টি, পাঠানো হচ্ছে '+submitting+'টি, যাচাই বাকি '+review+'টি। Settings → Print queue থেকে প্রিন্ট শেষ করুন বা কাগজ দেখে অপেক্ষার কপি ক্লিয়ার করুন।','settings');
 if(!runtime.online&&runtime.hasCounter)add('offline','সার্ভারের সংযোগ নেই','মূল কাউন্টারের দায়িত্ব সার্ভারে ছাড়তে সংযোগ প্রয়োজন। সংযোগ ফিরিয়ে Sync now দিয়ে আবার চেষ্টা করুন।','sync');
 if(local.settings.pendingTransfer||local.settings.pendingHandover)notes.push('আগের কাউন্টার রিলিজ / হস্তান্তরের অনুরোধ আছে। সংযোগ থাকলে সেটিই আবার সম্পন্ন হবে; নতুন লেনদেন তৈরি হবে না।');
 notes.push('Ctrl+S দিয়ে আলাদা করে রাখা সেভড অর্ডার লগআউটের কারণে মুছবে না।');return {blocked:issues.length>0,issues,notes,operatorLock:false};
}
export const logoutMessage=(status:LogoutStatus)=>'লগআউট হচ্ছে না:\n'+status.issues.map((issue,i)=>(i+1)+'. '+issue.title+' — '+issue.detail).join('\n');
