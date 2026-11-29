
/* TEST-ONLY stub: serves the VaultMate API locally so the UI can be driven offline. */
(function(){
  const real = window.fetch.bind(window);
  const CATS = [
    {id:'food',name:'Ăn uống',color:'#FF7A45',icon:'🍜'},
    {id:'fun',name:'Giải trí',color:'#FF5C8A',icon:'🎬'},
    {id:'shopping',name:'Mua sắm',color:'#9B5DE5',icon:'🛍️'},
    {id:'grocery',name:'Chợ - Siêu thị',color:'#00BBF9',icon:'🛒'},
    {id:'move',name:'Di chuyển',color:'#00C49A',icon:'🛵'}];
  let s = null;
  const now = () => new Date().toISOString();
  function fresh(){ return {session_id:'test'+Math.random().toString(36).slice(2,8),created_at:now(),
    user:{name:'Thiện Nhân',age:20,gender:'male',phone:'0900000000'},persona:'girlfriend',persona_name:'Ngọc',
    total_balance:1700000,wallet_allowance:200000,daily_cap:200000,month_fund:1700000,
    spent_today:0,spent_month:0,cat_spend:{food:120000,shopping:80000,move:60000,grocery:40000},
    mode_on:true,vault_locked:1500000,days_left:17,
    history:[{id:'ab12cd34',ts:now(),payee:'Quán cơm Bình Minh',amount:35000,category:'food',status:'auto_approved',note:null}],
    chat:[{from:'ai',kind:'text',text:'Anh ơi, em là người giữ két của anh từ hôm nay đó.',ts:now()}] }; }
  function derive(){ return {vault_locked:s.total_balance-s.wallet_allowance,
    days_left:17, categories:CATS, persona_meta:{id:s.persona,label:'Bạn Gái',emoji:'🎀'} }; }
  const json = (o,st=200) => new Response(JSON.stringify(o),{status:st,headers:{'Content-Type':'application/json'}});
  window.fetch = async function(input, init={}){
    const url = typeof input==='string'?input:(input&&input.url)||'';
    if(!url.startsWith('/api/')) return real(input,init);
    const method=(init.method||'GET').toUpperCase();
    const body=init.body?JSON.parse(init.body):{};
    if(url==='/api/personas') return json({items:['wife','mom','husband','girlfriend','boyfriend','secretary','duck'].map(id=>({id,label:id}))});
    if(url==='/api/scenarios') return json({items:[]});
    if(method==='GET'||body.action==='NEW_SESSION'){ if(!s) s=fresh(); return json({...s,...{ok:true,state:s,derived:derive()}}); }
    const a=body.action;
    if(a==='ONBOARD'){ s=fresh(); const p=body.payload||{};
      s.user={name:p.name||s.user.name,age:p.age||20,gender:'male',phone:p.phone||''};
      s.persona=p.persona||'girlfriend'; s.persona_name=p.persona_name||'Ngọc';
      s.daily_cap=p.daily_cap||200000; s.month_fund=p.month_fund||1700000;
      s.total_balance=s.month_fund; s.wallet_allowance=Math.min(s.daily_cap,s.month_fund);
      s.cat_spend={}; s.chat=[{from:'ai',kind:'text',text:'Chào anh, em giữ két cho anh nhé.',ts:now()}];
      return json({ok:true,state:s,derived:derive()}); }
    if(a==='MODE'){ s.mode_on=!!body.on; return json({ok:true,state:s,derived:derive()}); }
    if(a==='RESET'){ s=fresh(); return json({ok:true,state:s,derived:derive()}); }
    if(a==='CHAT'){ s.chat.push({from:'user',kind:'text',text:body.text,ts:now()});
      s.chat.push({from:'ai',kind:'text',text:'Dạ anh cứ tiêu trong hạn mức nhé, hết thì nhắn em.',ts:now()});
      return json({ok:true,reply:{reply_text:'ok',action:'APPROVE'},state:s,derived:derive()}); }
    if(a==='ANSWER'){ return json({ok:true,category:body.category,state:s,derived:derive()}); }
    if(a==='TRANSFER'){ const amt=Number(body.amount)||0;
      if(amt<=0) return json({ok:false,error:'amount must be positive'},400);
      if(amt>s.wallet_allowance){ s.chat.push({from:'system',kind:'hold',payee:body.payee,amount:amt,ts:now()});
        return json({ok:true,decision:'HOLD',state:s,derived:derive()}); }
      s.total_balance-=amt; s.spent_today+=amt; s.spent_month+=amt;
      s.wallet_allowance=Math.max(s.daily_cap-s.spent_today,0);
      const cat=body.category||'food'; s.cat_spend[cat]=(s.cat_spend[cat]||0)+amt;
      s.history.unshift({id:Math.random().toString(36).slice(2,10),ts:now(),payee:body.payee,amount:amt,category:cat,status:'auto_approved',note:null});
      return json({ok:true,decision:'APPROVE',category:cat,state:s,derived:derive()}); }
    return json({ok:false,error:'unknown action '+a},400);
  };
})();
