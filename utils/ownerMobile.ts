export const ownerToday=(now=Date.now())=>new Date(now+6*3600000).toISOString().slice(0,10);
export const ownerYesterday=(today:string)=>new Date(Date.parse(today+"T12:00:00Z")-86400000).toISOString().slice(0,10);
export const ownerMoney=(cents:number)=>"৳ "+new Intl.NumberFormat("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2}).format(cents/100);
export const ownerNumber=(value:number)=>new Intl.NumberFormat("en-IN",{maximumFractionDigits:3}).format(value);
export const ownerDate=(value:string)=>new Date(value+"T12:00:00+06:00").toLocaleDateString("bn-BD",{day:"numeric",month:"long",year:"numeric",timeZone:"Asia/Dhaka"});
export const ownerTime=(value:string)=>new Date(value).toLocaleTimeString("bn-BD",{hour:"2-digit",minute:"2-digit",timeZone:"Asia/Dhaka"});
