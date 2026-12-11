import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { LayoutDashboard, Wallet, Receipt, ChartNoAxesCombined, Plus, Search, Trash2, Pencil, X, ArrowDownLeft, ArrowUpRight, ChevronDown, CalendarDays, Download, Smartphone, Menu, CircleDollarSign, TrendingUp, PiggyBank, Sparkles } from 'lucide-react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, CartesianGrid } from 'recharts'
import './style.css'

const CATEGORIES = ['Food','Transportation','Education','Entertainment','Others']
const money = n => 'RM ' + Number(n || 0).toLocaleString('en-MY',{minimumFractionDigits:2,maximumFractionDigits:2})
const dateISO = d => { const x=new Date(d); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}` }
const parseDate = s => new Date(`${s}T12:00:00`)
const weekStart = s => { const d=parseDate(s); d.setDate(d.getDate()-((d.getDay()+6)%7)); return dateISO(d) }
const weekEnd = start => { const d=parseDate(start); d.setDate(d.getDate()+6); return dateISO(d) }
const fmtDate = s => parseDate(s).toLocaleDateString('en-MY',{day:'numeric',month:'short',year:'numeric'})
const thisWeek = weekStart(dateISO(new Date()))
const shiftDate = (s,days) => { const d=parseDate(s); d.setDate(d.getDate()+days); return dateISO(d) }
const seed = () => {
  const w0=thisWeek, w1=shiftDate(w0,-7), w2=shiftDate(w0,-14)
  return {
    allowances:[
      {id:crypto.randomUUID(),date:shiftDate(w2,0),amount:100,note:'Weekly allowance'},
      {id:crypto.randomUUID(),date:shiftDate(w1,0),amount:100,note:'Weekly allowance'},
      {id:crypto.randomUUID(),date:w0,amount:100,note:'Weekly allowance'}
    ],
    expenses:[
      {id:crypto.randomUUID(),name:'Lunch at cafeteria',amount:12,date:shiftDate(w2,1),category:'Food'},
      {id:crypto.randomUUID(),name:'Bus fare',amount:8,date:shiftDate(w2,2),category:'Transportation'},
      {id:crypto.randomUUID(),name:'Stationery',amount:15,date:shiftDate(w2,3),category:'Education'},
      {id:crypto.randomUUID(),name:'Dinner',amount:20,date:shiftDate(w2,5),category:'Food'},
      {id:crypto.randomUUID(),name:'Lunch',amount:18,date:shiftDate(w1,1),category:'Food'},
      {id:crypto.randomUUID(),name:'Transport',amount:12,date:shiftDate(w1,2),category:'Transportation'},
      {id:crypto.randomUUID(),name:'Movie',amount:20,date:shiftDate(w1,4),category:'Entertainment'},
      {id:crypto.randomUUID(),name:'Snacks',amount:30,date:shiftDate(w0,1),category:'Food'},
      {id:crypto.randomUUID(),name:'Printing notes',amount:10,date:shiftDate(w0,2),category:'Education'},
      {id:crypto.randomUUID(),name:'Bus fare',amount:8,date:shiftDate(w0,3),category:'Transportation'},
      {id:crypto.randomUUID(),name:'Drinks',amount:17,date:shiftDate(w0,4),category:'Food'}
    ]
  }
}
function App(){
  const [data,setData]=useState(()=>{try{const v=JSON.parse(localStorage.getItem('mypocket-data'));return v?.allowances&&v?.expenses?v:seed()}catch{return seed()}})
  const [page,setPage]=useState('Dashboard')
  const [modal,setModal]=useState(null)
  const [editing,setEditing]=useState(null)
  const [filter,setFilter]=useState('all')
  const [monthFilter,setMonthFilter]=useState('all')
  const [weekFilter,setWeekFilter]=useState('all')
  const [query,setQuery]=useState('')
  const [menu,setMenu]=useState(false)
  const [toast,setToast]=useState('')
  const [installPrompt,setInstallPrompt]=useState(null)
  useEffect(()=>{localStorage.setItem('mypocket-data',JSON.stringify(data))},[data])
  useEffect(()=>{const h=e=>{e.preventDefault();setInstallPrompt(e)};window.addEventListener('beforeinstallprompt',h);return()=>window.removeEventListener('beforeinstallprompt',h)},[])
  useEffect(()=>{if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})},[])
  const notify=t=>{setToast(t);setTimeout(()=>setToast(''),2400)}
  const totals=useMemo(()=>{
    const weeks={}
    data.allowances.forEach(a=>{const k=weekStart(a.date);weeks[k]??={allowance:0,expenses:0};weeks[k].allowance+=Number(a.amount)})
    data.expenses.forEach(e=>{const k=weekStart(e.date);weeks[k]??={allowance:0,expenses:0};weeks[k].expenses+=Number(e.amount)})
    Object.keys(weeks).forEach(k=>weeks[k].balance=weeks[k].allowance-weeks[k].expenses)
    const keys=Object.keys(weeks).sort()
    return {weeks,keys,totalAllowance:data.allowances.reduce((s,a)=>s+Number(a.amount),0),totalExpenses:data.expenses.reduce((s,e)=>s+Number(e.amount),0),savings:keys.reduce((s,k)=>s+weeks[k].balance,0)}
  },[data])
  const current=totals.weeks[thisWeek]||{allowance:0,expenses:0,balance:0}
  const recent=[...data.expenses.map(x=>({...x,type:'expense'})),...data.allowances.map(x=>({...x,name:x.note||'Weekly allowance',type:'income',category:'Allowance'}))].sort((a,b)=>b.date.localeCompare(a.date))
  const saveExpense=(item)=>{setData(d=>({...d,expenses:editing?d.expenses.map(x=>x.id===editing.id?{...item,id:editing.id}:x):[...d.expenses,{...item,id:crypto.randomUUID()}]}));setModal(null);setEditing(null);notify(editing?'Expense updated':'Expense added')}
  const saveAllowance=item=>{setData(d=>({...d,allowances:[...d.allowances,{...item,id:crypto.randomUUID()}]}));setModal(null);notify('Allowance recorded')}
  const deleteExpense=id=>{if(confirm('Delete this expense?')){setData(d=>({...d,expenses:d.expenses.filter(x=>x.id!==id)}));notify('Expense deleted')}}
  const deleteAllowance=id=>{if(confirm('Delete this allowance record?')){setData(d=>({...d,allowances:d.allowances.filter(x=>x.id!==id)}));notify('Allowance deleted')}}
  const reset=()=>{if(confirm('Delete all your data and restore the sample data?')){setData(seed());notify('Sample data restored')}}
  const clearSamples=()=>{if(confirm('Delete all sample transactions and allowance records? This cannot be undone.')){setData({allowances:[],expenses:[]});notify('All records cleared')}}
  const exportCSV=()=>{const rows=[['Type','Name','Date','Category','Amount'],...recent.map(x=>[x.type,x.name,x.date,x.category,x.amount])];const csv=rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='mypocket-transactions.csv';a.click();URL.revokeObjectURL(a.href)}
  const nav=[['Dashboard',LayoutDashboard],['Allowance',Wallet],['Expenses',Receipt],['Transactions',CalendarDays],['Analytics',ChartNoAxesCombined]]
  const chartWeeks=totals.keys.slice(-7).map(k=>({week:parseDate(k).toLocaleDateString('en',{day:'numeric',month:'short'}),spent:totals.weeks[k].expenses,allowance:totals.weeks[k].allowance,saved:totals.weeks[k].balance}))
  const months={};data.expenses.forEach(e=>{const k=e.date.slice(0,7);months[k]=(months[k]||0)+Number(e.amount)})
  const monthData=Object.entries(months).sort().slice(-6).map(([k,v])=>({month:new Date(k+'-02').toLocaleDateString('en',{month:'short'}),spent:v}))
  const cats=CATEGORIES.map(c=>({name:c,value:data.expenses.filter(e=>e.category===c).reduce((s,e)=>s+Number(e.amount),0)})).filter(x=>x.value>0)
  const palette=['#e8e8e8','#a7a7a7','#737373','#4e4e4e','#292929']
  const shown=recent.filter(x=>(filter==='all'||x.type===filter)&&(monthFilter==='all'||x.date.slice(0,7)===monthFilter)&&(weekFilter==='all'||weekStart(x.date)===weekFilter)&&(`${x.name} ${x.category}`.toLowerCase().includes(query.toLowerCase())))
  const weekRows=totals.keys.slice().reverse()
  const title=page==='Dashboard'?'Your money, in focus.':page==='Allowance'?'Allowance':'Expenses'
  return <div className="app-shell">
    <aside className={`sidebar ${menu?'open':''}`}>
      <div className="brand"><div className="brand-mark">M</div><span>my<span className="muted">pocket</span></span></div>
      <div className="nav-label">MENU</div>
      {nav.map(([n,I])=><button key={n} className={`nav-item ${page===n?'active':''}`} onClick={()=>{setPage(n);setMenu(false)}}><I size={18}/><span>{n}</span>{n==='Transactions'&&<span className="nav-count">{recent.length}</span>}</button>)}
      <div className="sidebar-bottom"><div className="mini-profile"><div className="avatar">MP</div><div><b>MyPocket</b><small>Personal account</small></div></div><button className="text-button" onClick={clearSamples}><Trash2 size={14}/> Clear all data</button></div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMenu(!menu)}><Menu size={20}/></button><div className="breadcrumb">Workspace <span>/</span> <b>{page}</b></div><div className="top-actions"><span className="today">{new Date().toLocaleDateString('en-MY',{weekday:'short',day:'numeric',month:'short'})}</span><button className="install-btn" onClick={()=>installPrompt?installPrompt.prompt():notify('On iPhone: Share → Add to Home Screen')}><Smartphone size={15}/> Install app</button></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">PERSONAL FINANCE</div><h1>{page==='Dashboard'?title:page==='Analytics'?'Reports & analytics':page==='Transactions'?'Transaction history':page==='Allowance'?'Weekly allowance':'Expense tracker'}</h1><p>{page==='Dashboard'?'A clear picture of where your money goes.':'Stay on top of every ringgit, one week at a time.'}</p></div><div className="heading-actions">{page!=='Allowance'&&<button className="primary-btn" onClick={()=>{setEditing(null);setModal('expense')}}><Plus size={17}/> Add expense</button>}{page==='Allowance'&&<button className="primary-btn" onClick={()=>setModal('allowance')}><Plus size={17}/> Add allowance</button>}</div></div>
        {page==='Dashboard'&&<>
          <section className="hero-card"><div><div className="hero-kicker"><Sparkles size={14}/> TOTAL ACCUMULATED SAVINGS</div><div className="hero-value">{money(totals.savings)}</div><div className="hero-foot"><span className="live-dot"></span> Across {totals.keys.length} recorded {totals.keys.length===1?'week':'weeks'}</div></div><div className="hero-graphic"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="coin"><span>RM</span></div></div></section>
          <div className="stat-grid">
            <Stat icon={Wallet} label="This week's allowance" value={money(current.allowance)} note="Money received this week"/>
            <Stat icon={Receipt} label="Expenses this week" value={money(current.expenses)} note="Your total spending"/>
            <Stat icon={PiggyBank} label="Remaining balance" value={money(current.balance)} note={current.balance<0?'You spent more than your allowance':'Allowance minus expenses'} negative={current.balance<0}/>
          </div>
          <div className="section-grid"><section className="panel chart-panel"><div className="panel-head"><div><h3>Weekly spending</h3><p>Your spending over the last 7 recorded weeks</p></div><span className="pill">LAST 7 WEEKS</span></div><div className="chart-wrap">{chartWeeks.length?<ResponsiveContainer width="100%" height="100%"><BarChart data={chartWeeks} margin={{top:8,right:4,left:-18,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#252525"/><XAxis dataKey="week" tick={{fill:'#858585',fontSize:11}} axisLine={false} tickLine={false}/><YAxis tick={{fill:'#777',fontSize:10}} axisLine={false} tickLine={false}/><Tooltip contentStyle={{background:'#181818',border:'1px solid #333',borderRadius:12,color:'#fff'}} formatter={v=>money(v)}/><Bar dataKey="spent" name="Spent" fill="#e5e5e5" radius={[5,5,0,0]} maxBarSize={34}/></BarChart></ResponsiveContainer>:<Empty text="Add expenses to see your weekly chart."/>}</div></section>
          <section className="panel"><div className="panel-head"><div><h3>Recent transactions</h3><p>Your latest money activity</p></div><button className="link-btn" onClick={()=>setPage('Transactions')}>View all <span>→</span></button></div><div className="transaction-list">{recent.slice(0,5).map(x=><Transaction key={x.id} item={x}/>) }{!recent.length&&<Empty text="Your transactions will appear here."/>}</div></section></div>
          <section className="panel week-panel"><div className="panel-head"><div><h3>Weekly savings overview</h3><p>Each week's balance is counted once in your total savings.</p></div><button className="link-btn" onClick={()=>setPage('Allowance')}>View records →</button></div><div className="week-table"><div className="week-row table-head"><span>WEEK</span><span>ALLOWANCE</span><span>EXPENSES</span><span>WEEKLY SAVINGS</span></div>{weekRows.slice(0,4).map(k=><div className="week-row" key={k}><span><b>{fmtDate(k)}</b><small>– {fmtDate(weekEnd(k))}</small></span><span>{money(totals.weeks[k].allowance)}</span><span>{money(totals.weeks[k].expenses)}</span><strong className={totals.weeks[k].balance<0?'negative':''}>{money(totals.weeks[k].balance)}</strong></div>)}</div></section>
        </>}
        {page==='Allowance'&&<><div className="stat-grid two"><Stat icon={Wallet} label="Total allowance received" value={money(totals.totalAllowance)} note="All recorded weeks"/><Stat icon={PiggyBank} label="Accumulated savings" value={money(totals.savings)} note="Sum of weekly balances"/></div><section className="panel"><div className="panel-head"><div><h3>Allowance records</h3><p>Each entry is saved separately. Earlier weeks are never overwritten.</p></div><button className="primary-btn small" onClick={()=>setModal('allowance')}><Plus size={15}/> Record allowance</button></div><div className="records">{[...data.allowances].sort((a,b)=>b.date.localeCompare(a.date)).map(a=><div className="record" key={a.id}><div className="record-icon"><ArrowDownLeft size={18}/></div><div className="record-main"><b>{a.note||'Weekly allowance'}</b><small>{fmtDate(a.date)} · Week of {fmtDate(weekStart(a.date))}</small></div><strong className="positive">+{money(a.amount)}</strong><button className="icon-btn danger-icon" onClick={()=>deleteAllowance(a.id)}><Trash2 size={16}/></button></div>)}{!data.allowances.length&&<Empty text="No allowance records yet. Add your first weekly allowance."/>}</div></section></>}
        {page==='Expenses'&&<><div className="stat-grid two"><Stat icon={Receipt} label="Total expenses" value={money(totals.totalExpenses)} note="All recorded expenses"/><Stat icon={CalendarDays} label="This week's spending" value={money(current.expenses)} note="Since Monday"/></div><section className="panel"><div className="panel-head"><div><h3>All expenses</h3><p>Manage your daily spending.</p></div><button className="primary-btn small" onClick={()=>{setEditing(null);setModal('expense')}}><Plus size={15}/> Add expense</button></div><div className="records">{[...data.expenses].sort((a,b)=>b.date.localeCompare(a.date)).map(e=><div className="record" key={e.id}><div className="record-icon"><Receipt size={17}/></div><div className="record-main"><b>{e.name}</b><small>{e.category} · {fmtDate(e.date)}</small></div><strong className="negative">−{money(e.amount)}</strong><button className="icon-btn" onClick={()=>{setEditing(e);setModal('expense')}}><Pencil size={15}/></button><button className="icon-btn danger-icon" onClick={()=>deleteExpense(e.id)}><Trash2 size={16}/></button></div>)}{!data.expenses.length&&<Empty text="No expenses yet. Add your first expense."/>}</div></section></>}
        {page==='Transactions'&&<section className="panel"><div className="panel-head"><div><h3>All transactions</h3><p>{recent.length} income and expense records</p></div><button className="secondary-btn" onClick={exportCSV}><Download size={15}/> Export CSV</button></div><div className="filters"><div className="searchbox"><Search size={16}/><input placeholder="Search transactions..." value={query} onChange={e=>setQuery(e.target.value)}/></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All types</option><option value="income">Income</option><option value="expense">Expenses</option></select><select value={weekFilter} onChange={e=>setWeekFilter(e.target.value)}><option value="all">All weeks</option>{[...new Set(recent.map(x=>weekStart(x.date)))].sort().reverse().map(w=><option key={w} value={w}>Week of {fmtDate(w)}</option>)}</select><select value={monthFilter} onChange={e=>setMonthFilter(e.target.value)}><option value="all">All months</option>{[...new Set(recent.map(x=>x.date.slice(0,7)))].sort().reverse().map(m=><option key={m} value={m}>{new Date(m+'-02').toLocaleDateString('en',{month:'long',year:'numeric'})}</option>)}</select></div><div className="transaction-list full">{shown.map(x=><Transaction key={x.id} item={x}/>) }{!shown.length&&<Empty text="No transactions match your filters."/>}</div></section>}
        {page==='Analytics'&&<><div className="stat-grid two"><Stat icon={TrendingUp} label="Total spending" value={money(totals.totalExpenses)} note="Across all recorded transactions"/><Stat icon={CircleDollarSign} label="Total saved" value={money(totals.savings)} note="Accumulated weekly balances"/></div><div className="section-grid"><section className="panel chart-panel"><div className="panel-head"><div><h3>Monthly spending</h3><p>Expenses grouped by month</p></div></div><div className="chart-wrap">{monthData.length?<ResponsiveContainer width="100%" height="100%"><BarChart data={monthData} margin={{top:8,right:4,left:-18,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#252525"/><XAxis dataKey="month" tick={{fill:'#858585',fontSize:11}} axisLine={false} tickLine={false}/><YAxis tick={{fill:'#777',fontSize:10}} axisLine={false} tickLine={false}/><Tooltip contentStyle={{background:'#181818',border:'1px solid #333',borderRadius:12,color:'#fff'}} formatter={v=>money(v)}/><Bar dataKey="spent" name="Spent" fill="#e5e5e5" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer>:<Empty text="Add expenses to see monthly trends."/>}</div></section><section className="panel chart-panel"><div className="panel-head"><div><h3>Spending by category</h3><p>Where your money goes</p></div></div><div className="donut-wrap">{cats.length?<><ResponsiveContainer width="100%" height="72%"><PieChart><Pie data={cats} dataKey="value" nameKey="name" innerRadius={55} outerRadius={83} paddingAngle={3} stroke="none">{cats.map((c,i)=><Cell key={c.name} fill={palette[i%palette.length]}/>)}</Pie><Tooltip formatter={v=>money(v)} contentStyle={{background:'#181818',border:'1px solid #333',borderRadius:12,color:'#fff'}}/></PieChart></ResponsiveContainer><div className="legend">{cats.map((c,i)=><span key={c.name}><i style={{background:palette[i%palette.length]}}/>{c.name}<b>{money(c.value)}</b></span>)}</div></>:<Empty text="Category breakdown will appear once you add expenses."/>}</div></section></div><section className="panel"><div className="panel-head"><div><h3>Weekly savings trend</h3><p>Allowance minus expenses for each week</p></div></div><div className="chart-wrap">{chartWeeks.length?<ResponsiveContainer width="100%" height="100%"><BarChart data={chartWeeks} margin={{top:8,right:4,left:-18,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#252525"/><XAxis dataKey="week" tick={{fill:'#858585',fontSize:11}} axisLine={false} tickLine={false}/><YAxis tick={{fill:'#777',fontSize:10}} axisLine={false} tickLine={false}/><Tooltip contentStyle={{background:'#181818',border:'1px solid #333',borderRadius:12,color:'#fff'}} formatter={v=>money(v)}/><Bar dataKey="saved" name="Weekly balance" fill="#c9c9c9" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer>:<Empty text="No weekly data yet."/>}</div></section></>}
        <footer className="footer"><span>MYPOCKET © {new Date().getFullYear()}</span><span>Made for mindful money habits.</span><button onClick={reset}>Restore sample data</button></footer>
      </div>
    </main>
    {modal&&<Modal type={modal} editing={editing} onClose={()=>{setModal(null);setEditing(null)}} onSaveExpense={saveExpense} onSaveAllowance={saveAllowance}/>}
    {toast&&<div className="toast">{toast}</div>}
  </div>
}
function Stat({icon:Icon,label,value,note,negative}){return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon"><Icon size={17}/></div></div><div className={`stat-value ${negative?'negative':''}`}>{value}</div><div className="stat-note">{note}</div></div>}
function Transaction({item}){const inc=item.type==='income';return <div className="transaction"><div className={`transaction-icon ${inc?'income':''}`}>{inc?<ArrowDownLeft size={17}/>:<ArrowUpRight size={17}/>}</div><div className="transaction-main"><b>{item.name}</b><small>{item.category} · {fmtDate(item.date)}</small></div><strong className={inc?'positive':'negative'}>{inc?'+':'−'}{money(item.amount)}</strong></div>}
function Empty({text}){return <div className="empty"><div className="empty-mark"><Receipt size={20}/></div><span>{text}</span></div>}
function Modal({type,editing,onClose,onSaveExpense,onSaveAllowance}){
 const isAllowance=type==='allowance'
 const [name,setName]=useState(editing?.name||'')
 const [amount,setAmount]=useState(editing?.amount||'')
 const [date,setDate]=useState(editing?.date||dateISO(new Date()))
 const [category,setCategory]=useState(editing?.category||'Food')
 const [note,setNote]=useState('Weekly allowance')
 const submit=e=>{e.preventDefault();const n=Number(amount);if(!Number.isFinite(n)||n<=0)return alert('Please enter an amount greater than RM 0.');if(isAllowance)onSaveAllowance({date,amount:n,note:note.trim()||'Weekly allowance'});else if(!name.trim())return alert('Please enter an expense name.');else onSaveExpense({name:name.trim(),amount:n,date,category})}
 return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><form className="modal" onSubmit={submit}><div className="modal-head"><div><div className="eyebrow">{isAllowance?'INCOME':'DAILY SPENDING'}</div><h2>{isAllowance?'Record allowance':editing?'Edit expense':'Add expense'}</h2></div><button type="button" className="icon-btn" onClick={onClose}><X size={19}/></button></div>{isAllowance?<label>Source / note<input value={note} onChange={e=>setNote(e.target.value)} placeholder="Weekly allowance"/></label>:<label>Expense name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Lunch"/></label>}<label>Amount (RM)<div className="amount-input"><span>RM</span><input required type="number" min="0.01" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00"/></div></label><label>Date<input required type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>{!isAllowance&&<label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label>}<div className="modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button className="primary-btn" type="submit">{isAllowance?'Save allowance':editing?'Save changes':'Add expense'}</button></div></form></div>
}
createRoot(document.getElementById('root')).render(<App/>)
