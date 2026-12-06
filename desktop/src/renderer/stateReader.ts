/* ── Slow state replies cannot overwrite a later sign-in or restored counter. ── */
export class StateReader<T>{
 private sequence=0;
 private current:T|undefined;
 constructor(private fetch:()=>Promise<T>,private apply:(state:T)=>void){}
 async read(){const id=++this.sequence;try{const state=await this.fetch();if(id===this.sequence){this.current=state;this.apply(state);}}catch(error){if(id===this.sequence)throw error;}}
 accept(state:T){++this.sequence;this.current=state;this.apply(state);}
 // A committed local action must take effect even if a background read is still pending.
 update(change:(state:T)=>T){if(this.current!==undefined)this.accept(change(this.current));}
 invalidate(){++this.sequence;}
}
