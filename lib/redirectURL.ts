/* Next can normalize request.url to localhost; LAN redirects must keep HTTP Host. */
export function redirectURL(request:{url:string;headers:Headers},pathname:string){const base=new URL(request.url),host=request.headers.get('host');if(host&&/^[a-z0-9.-]+(?::\d{1,5})?$/i.test(host)){try{const actual=new URL(base.protocol+'//'+host);base.hostname=actual.hostname;base.port=actual.port;}catch{}}
 base.pathname=pathname;base.search='';base.hash='';return base;
}
