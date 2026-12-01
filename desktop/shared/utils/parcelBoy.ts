import {ApiError} from './ApiError';
/* Print attribution is separate from the employee who recorded or collected a bill. */
export function parcelBoyName(value:unknown){if(value===undefined||value===null||value==='')return 'Rohim';if(typeof value!=='string'||value.trim().length>80||/[\u0000-\u001f\u007f]/.test(value))throw new ApiError(400,'পার্সেল বয়ের সঠিক নাম দিন, সর্বোচ্চ ৮০ অক্ষর।');return value.trim()||'Rohim';}
