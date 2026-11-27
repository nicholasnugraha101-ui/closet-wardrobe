import { useEffect, useMemo, useRef, useState } from 'react'
import {
  LayoutDashboard, Shirt, Layers3, CalendarDays, Settings, Search, Plus,
  Heart, MoreHorizontal, CloudSun, ArrowUpRight, X, Upload, Trash2,
  Pencil, Check, ChevronLeft, ChevronRight, Sparkles, SlidersHorizontal,
  Menu, CircleHelp, Footprints, Watch, BriefcaseBusiness, Sun, Moon,
  CalendarCheck, ShirtIcon
} from 'lucide-react'

type Category = 'Tops' | 'Bottoms' | 'Outerwear' | 'Shoes' | 'Accessories'
type Clothing = { id: string; name: string; category: Category; color: string; brand: string; image: string; createdAt: number }
type Outfit = { id: string; name: string; itemIds: string[]; occasion: string; favorite: boolean; createdAt: number }
type Plan = { id: string; outfitId: string; date: string; note: string }
type Page = 'Overview' | 'My wardrobe' | 'Outfit studio' | 'Calendar'

const demoItems: Clothing[] = [
  { id:'demo-1', name:'Relaxed Oxford Shirt', category:'Tops', color:'White', brand:'Everyday', image:'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=700&q=85', createdAt:1 },
  { id:'demo-2', name:'Straight-leg Trousers', category:'Bottoms', color:'Charcoal', brand:'Studio', image:'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=700&q=85', createdAt:2 },
  { id:'demo-3', name:'Classic Knit Polo', category:'Tops', color:'Navy', brand:'Essentials', image:'https://images.unsplash.com/photo-1627225924765-552d49cf47ad?w=700&q=85', createdAt:3 },
  { id:'demo-4', name:'Minimal Leather Shoes', category:'Shoes', color:'Black', brand:'Atelier', image:'https://images.unsplash.com/photo-1614252369475-531atak8f0?w=700&q=85', createdAt:4 },
  { id:'demo-5', name:'Soft Tailored Jacket', category:'Outerwear', color:'Beige', brand:'Studio', image:'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=700&q=85', createdAt:5 },
  { id:'demo-6', name:'Everyday Denim', category:'Bottoms', color:'Blue', brand:'Denim Co.', image:'https://images.unsplash.com/photo-1542272604-787c3835535d?w=700&q=85', createdAt:6 },
  { id:'demo-7', name:'Canvas Tote', category:'Accessories', color:'Cream', brand:'Daily', image:'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=700&q=85', createdAt:7 },
  { id:'demo-8', name:'Relaxed Knitwear', category:'Tops', color:'Grey', brand:'Essentials', image:'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=700&q=85', createdAt:8 }
]
const initialOutfits: Outfit[] = [
  { id:'out-1', name:'Quiet confidence', itemIds:['demo-1','demo-2','demo-4'], occasion:'Everyday', favorite:true, createdAt:1 },
  { id:'out-2', name:'Coffee & errands', itemIds:['demo-3','demo-6','demo-7'], occasion:'Casual', favorite:false, createdAt:2 }
]
const categories: Category[] = ['Tops','Bottoms','Outerwear','Shoes','Accessories']
const today = new Date()
const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
const read = <T,>(key: string, fallback: T): T => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback } catch { return fallback }
}
const uid = () => Math.random().toString(36).slice(2, 10)

export default function App() {
  const [page, setPage] = useState<Page>('Overview')
  const [items, setItems] = useState<Clothing[]>(() => read('closet-items', demoItems))
  const [outfits, setOutfits] = useState<Outfit[]>(() => read('closet-outfits', initialOutfits))
  const [plans, setPlans] = useState<Plan[]>(() => read('closet-plans', []))
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All pieces')
  const [modal, setModal] = useState<'item'|'outfit'|'plan'|null>(null)
  const [editingItem, setEditingItem] = useState<Clothing|null>(null)
  const [editingOutfit, setEditingOutfit] = useState<Outfit|null>(null)
  const [selectedDate, setSelectedDate] = useState(dateKey(today))
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [mobileNav, setMobileNav] = useState(false)
  const [toast, setToast] = useState('')
  const [draftIds, setDraftIds] = useState<string[]>([])
  const [itemForm, setItemForm] = useState({ name:'', category:'Tops' as Category, color:'', brand:'', image:'' })
  const [outfitForm, setOutfitForm] = useState({ name:'', occasion:'Everyday' })
  const [planForm, setPlanForm] = useState({ outfitId:'', date:dateKey(today), note:'' })
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => { localStorage.setItem('closet-items', JSON.stringify(items)) }, [items])
  useEffect(() => { localStorage.setItem('closet-outfits', JSON.stringify(outfits)) }, [outfits])
  useEffect(() => { localStorage.setItem('closet-plans', JSON.stringify(plans)) }, [plans])
  useEffect(() => { if (toast) { const t = window.setTimeout(() => setToast(''), 2600); return () => window.clearTimeout(t) } }, [toast])

  const filteredItems = useMemo(() => items.filter(item => {
    const matchesCategory = categoryFilter === 'All pieces' || item.category === categoryFilter
    const matchesQuery = `${item.name} ${item.color} ${item.brand} ${item.category}`.toLowerCase().includes(query.toLowerCase())
    return matchesCategory && matchesQuery
  }), [items, categoryFilter, query])
  const upcoming = [...plans].filter(p => p.date >= dateKey(today)).sort((a,b) => a.date.localeCompare(b.date)).slice(0,3)
  const getOutfit = (id: string) => outfits.find(o => o.id === id)
  const getItem = (id: string) => items.find(i => i.id === id)
  const openNewItem = () => { setEditingItem(null); setItemForm({name:'',category:'Tops',color:'',brand:'',image:''}); setModal('item') }
  const openEditItem = (item: Clothing) => { setEditingItem(item); setItemForm({name:item.name,category:item.category,color:item.color,brand:item.brand,image:item.image}); setModal('item') }
  const saveItem = () => {
    if (!itemForm.name.trim()) return
    if (editingItem) setItems(prev => prev.map(i => i.id === editingItem.id ? {...i,...itemForm} : i))
    else setItems(prev => [{...itemForm,id:uid(),createdAt:Date.now()},...prev])
    setModal(null); setToast(editingItem ? 'Piece updated' : 'Piece added to your wardrobe')
  }
  const deleteItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id))
    setOutfits(prev => prev.map(o => ({...o,itemIds:o.itemIds.filter(x => x !== id)})))
    setToast('Piece removed')
  }
  const saveOutfit = () => {
    if (!outfitForm.name.trim() || draftIds.length === 0) return
    if (editingOutfit) setOutfits(prev => prev.map(o => o.id === editingOutfit.id ? {...o,name:outfitForm.name,occasion:outfitForm.occasion,itemIds:draftIds} : o))
    else setOutfits(prev => [{id:uid(),name:outfitForm.name,occasion:outfitForm.occasion,itemIds:draftIds,favorite:false,createdAt:Date.now()},...prev])
    setModal(null); setEditingOutfit(null); setDraftIds([]); setToast('Outfit saved')
  }
  const openOutfit = (outfit?: Outfit) => {
    setEditingOutfit(outfit || null); setDraftIds(outfit ? outfit.itemIds : [])
    setOutfitForm({name:outfit?.name || '',occasion:outfit?.occasion || 'Everyday'}); setModal('outfit')
  }
  const toggleFavorite = (id: string) => setOutfits(prev => prev.map(o => o.id === id ? {...o,favorite:!o.favorite} : o))
  const savePlan = () => {
    if (!planForm.outfitId) return
    setPlans(prev => [...prev.filter(p => !(p.date === planForm.date && p.outfitId === planForm.outfitId)),{...planForm,id:uid()}])
    setModal(null); setToast('Outfit added to calendar')
  }
  const nav = (p: Page) => { setPage(p); setMobileNav(false) }
  const pageTitles: Record<Page,string> = { Overview:'A little more intentional.', 'My wardrobe':'Your wardrobe, curated.', 'Outfit studio':'Put it all together.', Calendar:'Make getting dressed effortless.' }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?'mobile-open':''}`}>
      <div className="brand"><div className="brand-mark">c.</div><div><div className="brand-name">closet</div><div className="brand-caption">THE EVERYDAY EDIT</div></div></div>
      <div className="side-label">WORKSPACE</div>
      <nav className="nav-list">
        {([{name:'Overview',icon:LayoutDashboard},{name:'My wardrobe',icon:Shirt},{name:'Outfit studio',icon:Layers3},{name:'Calendar',icon:CalendarDays}] as const).map(({name,icon:Icon}) =>
          <button key={name} className={`nav-item ${page===name?'active':''}`} onClick={()=>nav(name)}><Icon size={18}/><span>{name}</span>{name==='My wardrobe' && <span className="nav-count">{items.length}</span>}</button>
        )}
      </nav>
      <div className="sidebar-bottom">
        <div className="tip-card"><Sparkles size={16}/><p>Style is less about having more, and more about making the most of what you have.</p><span>THE CLOSET NOTE</span></div>
        <button className="nav-item muted" onClick={()=>setToast('Settings will be available in a later version')}><Settings size={18}/><span>Settings</span></button>
        <div className="profile"><div className="avatar">Y</div><div><strong>Your space</strong><small>Personal wardrobe</small></div><MoreHorizontal size={18}/></div>
      </div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu icon-button" onClick={()=>setMobileNav(!mobileNav)}><Menu size={20}/></button>
        <div className="breadcrumb">YOUR SPACE <span>/</span> {page.toUpperCase()}</div>
        <div className="top-actions"><span className="date-label">{today.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}</span><button className="weather-pill" onClick={()=>setToast('Weather suggestions are coming soon')}><Sun size={15}/> <span>Today, your way</span></button></div>
      </header>

      <div className="content">
        <div className="page-heading">
          <div><div className="eyebrow">YOUR PERSONAL STYLE SPACE</div><h1>{pageTitles[page]}</h1><p>{page==='Overview'?'A considered wardrobe makes everyday choices feel simple.':page==='My wardrobe'?'Everything you own, in one thoughtful place.':page==='Outfit studio'?'Create combinations that feel like you.':'A little planning goes a long way.'}</p></div>
          <div className="heading-actions">{page==='My wardrobe' && <button className="primary-button" onClick={openNewItem}><Plus size={17}/> Add a piece</button>}{page==='Outfit studio' && <button className="primary-button" onClick={()=>openOutfit()}><Plus size={17}/> Create outfit</button>}{page==='Calendar' && <button className="primary-button" onClick={()=>{setPlanForm({outfitId:outfits[0]?.id||'',date:selectedDate,note:''});setModal('plan')}}><Plus size={17}/> Plan an outfit</button>}</div>
        </div>

        {page==='Overview' && <Overview items={items} outfits={outfits} upcoming={upcoming} getOutfit={getOutfit} getItem={getItem} onNavigate={nav} onAdd={openNewItem} onOpenOutfit={openOutfit} onPlan={()=>{setPlanForm({outfitId:outfits[0]?.id||'',date:dateKey(today),note:''});setModal('plan')}}/>}
        {page==='My wardrobe' && <section>
          <div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search your pieces..."/></div><div className="filter-wrap"><SlidersHorizontal size={16}/><select value={categoryFilter} onChange={e=>setCategoryFilter(e.target.value)}><option>All pieces</option>{categories.map(c=><option key={c}>{c}</option>)}</select></div><span className="result-count">{filteredItems.length} PIECES</span></div>
          {filteredItems.length ? <div className="wardrobe-grid">{filteredItems.map(item=><ItemCard key={item.id} item={item} onEdit={()=>openEditItem(item)} onDelete={()=>deleteItem(item.id)}/>)}</div> : <EmptyState title="Nothing in this corner yet" text="Try another search or add a new piece to your wardrobe." action="Add a piece" onClick={openNewItem}/>}
        </section>}
        {page==='Outfit studio' && <section>
          <div className="section-top"><div><h2>Saved combinations</h2><p>{outfits.length} looks in your collection</p></div><div className="sort-note">YOUR PERSONAL LOOKBOOK</div></div>
          {outfits.length ? <div className="outfit-grid">{outfits.map(o=><OutfitCard key={o.id} outfit={o} items={items} onEdit={()=>openOutfit(o)} onFavorite={()=>toggleFavorite(o.id)} onPlan={()=>{setPlanForm({outfitId:o.id,date:selectedDate,note:''});setModal('plan')}} onDelete={()=>{setOutfits(prev=>prev.filter(x=>x.id!==o.id));setPlans(prev=>prev.filter(p=>p.outfitId!==o.id));setToast('Outfit deleted')}}/>)}</div> : <EmptyState title="Your lookbook starts here" text="Build your first outfit from the pieces you already own." action="Create outfit" onClick={()=>openOutfit()}/>}
        </section>}
        {page==='Calendar' && <CalendarPage month={month} setMonth={setMonth} selectedDate={selectedDate} setSelectedDate={setSelectedDate} plans={plans} outfits={outfits} items={items} onAdd={()=>{setPlanForm({outfitId:outfits[0]?.id||'',date:selectedDate,note:''});setModal('plan')}} onRemove={id=>{setPlans(prev=>prev.filter(p=>p.id!==id));setToast('Plan removed')}}/>}
      </div>
      <footer className="footer"><span>© 2026 CLOSET STUDIO</span><span>MADE FOR THE EVERYDAY EDIT</span></footer>
    </main>

    {modal==='item' && <Modal title={editingItem?'Edit piece':'Add to your wardrobe'} subtitle="A good wardrobe begins with knowing what you own." onClose={()=>setModal(null)}>
      <div className="form-grid">
        <label className="field full">Piece name<input value={itemForm.name} onChange={e=>setItemForm({...itemForm,name:e.target.value})} placeholder="e.g. Relaxed Oxford Shirt"/></label>
        <label className="field">Category<select value={itemForm.category} onChange={e=>setItemForm({...itemForm,category:e.target.value as Category})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
        <label className="field">Main color<input value={itemForm.color} onChange={e=>setItemForm({...itemForm,color:e.target.value})} placeholder="e.g. Navy"/></label>
        <label className="field full">Brand <span className="optional">(optional)</span><input value={itemForm.brand} onChange={e=>setItemForm({...itemForm,brand:e.target.value})} placeholder="Brand or store"/></label>
        <div className="field full"><span className="field-label">Photo</span><input ref={fileRef} type="file" accept="image/*" hidden onChange={e=>{const file=e.target.files?.[0];if(file){const reader=new FileReader();reader.onload=()=>setItemForm(f=>({...f,image:String(reader.result)}));reader.readAsDataURL(file)}}}/><button className="upload-area" onClick={()=>fileRef.current?.click()}><Upload size={19}/><span>{itemForm.image?'Photo selected — click to replace':'Upload a photo from your device'}</span><small>JPG, PNG or WEBP</small></button>{itemForm.image && <img className="upload-preview" src={itemForm.image} alt="Selected clothing preview"/>}</div>
      </div>
      <div className="modal-actions"><button className="secondary-button" onClick={()=>setModal(null)}>Cancel</button><button className="primary-button" onClick={saveItem} disabled={!itemForm.name.trim()}>{editingItem?'Save changes':'Add piece'}</button></div>
    </Modal>}
    {modal==='outfit' && <Modal title={editingOutfit?'Edit your outfit':'Create an outfit'} subtitle="Choose the pieces that make the look." onClose={()=>setModal(null)} wide>
      <div className="field"><span className="field-label">Outfit name</span><input value={outfitForm.name} onChange={e=>setOutfitForm({...outfitForm,name:e.target.value})} placeholder="e.g. Sunday in the city"/></div>
      <div className="field outfit-occasion"><span className="field-label">Occasion</span><select value={outfitForm.occasion} onChange={e=>setOutfitForm({...outfitForm,occasion:e.target.value})}>{['Everyday','Casual','University','Work','Date','Special occasion'].map(x=><option key={x}>{x}</option>)}</select></div>
      <div className="picker-heading"><span>SELECT PIECES</span><small>{draftIds.length} selected</small></div>
      {items.length ? <div className="piece-picker">{items.map(i=><button key={i.id} className={`picker-piece ${draftIds.includes(i.id)?'chosen':''}`} onClick={()=>setDraftIds(prev=>prev.includes(i.id)?prev.filter(x=>x!==i.id):[...prev,i.id])}><img src={i.image||'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400'} alt=""/><span>{i.name}</span>{draftIds.includes(i.id)&&<span className="check-mark"><Check size={13}/></span>}</button>)}</div> : <p className="muted-copy">Add some clothing pieces to your wardrobe first.</p>}
      <div className="modal-actions"><button className="secondary-button" onClick={()=>setModal(null)}>Cancel</button><button className="primary-button" disabled={!outfitForm.name.trim()||draftIds.length===0} onClick={saveOutfit}>Save outfit</button></div>
    </Modal>}
    {modal==='plan' && <Modal title="Plan an outfit" subtitle="A little preparation for a smoother morning." onClose={()=>setModal(null)}>
      <div className="form-grid"><label className="field full">Choose an outfit<select value={planForm.outfitId} onChange={e=>setPlanForm({...planForm,outfitId:e.target.value})}><option value="">Select an outfit</option>{outfits.map(o=><option value={o.id} key={o.id}>{o.name}</option>)}</select></label><label className="field full">Date<input type="date" value={planForm.date} onChange={e=>setPlanForm({...planForm,date:e.target.value})}/></label><label className="field full">Note <span className="optional">(optional)</span><input value={planForm.note} onChange={e=>setPlanForm({...planForm,note:e.target.value})} placeholder="Anything to remember?"/></label></div>
      <div className="modal-actions"><button className="secondary-button" onClick={()=>setModal(null)}>Cancel</button><button className="primary-button" onClick={savePlan} disabled={!planForm.outfitId}>Add to calendar</button></div>
    </Modal>}
    {toast && <div className="toast"><Check size={16}/>{toast}</div>}
  </div>
}

function Overview({items,outfits,upcoming,getOutfit,getItem,onNavigate,onAdd,onOpenOutfit,onPlan}:any) {
  const favorites = outfits.filter((o:Outfit)=>o.favorite)
  return <div className="overview-layout">
    <div className="overview-main">
      <div className="welcome-card"><div className="welcome-copy"><span className="eyebrow light">A NOTE TO YOURSELF</span><h2>Wear what feels<br/><em>like you.</em></h2><p>Less getting dressed in a rush.<br/>More getting dressed with intention.</p><button className="light-button" onClick={()=>onNavigate('My wardrobe')}>Explore your wardrobe <ArrowUpRight size={15}/></button></div><div className="welcome-image"><img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1100&q=90" alt="Curated neutral fashion editorial"/></div><div className="welcome-index">01 / YOUR DAILY EDIT</div></div>
      <div className="stats-grid"><Stat icon={Shirt} label="WARDROBE PIECES" value={items.length} note="Pieces in your collection"/><Stat icon={Layers3} label="SAVED OUTFITS" value={outfits.length} note="Looks ready to wear"/><Stat icon={Heart} label="FAVORITES" value={favorites.length} note="Your most-loved looks"/></div>
      <div className="section-top"><div><h2>Recently in your wardrobe</h2><p>A few pieces from your collection</p></div><button className="text-link" onClick={()=>onNavigate('My wardrobe')}>View all <ArrowUpRight size={15}/></button></div>
      <div className="mini-items">{items.slice(0,4).map((item:Clothing)=><div className="mini-item" key={item.id}><img src={item.image} alt={item.name}/><span>{item.name}</span><small>{item.category}</small></div>)}</div>
      <div className="section-top favorite-heading"><div><h2>Your saved looks</h2><p>Combinations worth coming back to</p></div><button className="text-link" onClick={()=>onNavigate('Outfit studio')}>Open lookbook <ArrowUpRight size={15}/></button></div>
      <div className="mini-outfits">{outfits.slice(0,2).map((o:Outfit)=><button className="mini-outfit" key={o.id} onClick={()=>onOpenOutfit(o)}><div className="mini-outfit-images">{o.itemIds.slice(0,3).map(id=>getItem(id)).filter(Boolean).map((i:Clothing)=><img key={i.id} src={i.image} alt=""/>)}</div><div><strong>{o.name}</strong><small>{o.occasion} · {o.itemIds.length} pieces</small></div><ArrowUpRight size={16}/></button>)}</div>
    </div>
    <aside className="overview-aside">
      <div className="aside-heading"><div><span className="eyebrow">YOUR WEEK, AT A GLANCE</span><h3>Coming up</h3></div><CalendarDays size={19}/></div>
      {upcoming.length ? <div className="upcoming-list">{upcoming.map((p:Plan)=>{const o=getOutfit(p.outfitId);return o?<div className="upcoming-item" key={p.id}><div className="upcoming-date"><strong>{new Date(p.date+'T00:00:00').getDate()}</strong><small>{new Date(p.date+'T00:00:00').toLocaleDateString('en-US',{month:'short'}).toUpperCase()}</small></div><div className="upcoming-detail"><strong>{o.name}</strong><small>{o.occasion}{p.note?` · ${p.note}`:''}</small></div><ChevronRight size={16}/></div>:null})}</div> : <div className="empty-upcoming"><CalendarCheck size={25}/><strong>A little room for plans.</strong><p>Schedule an outfit and make tomorrow one less thing to think about.</p></div>}
      <button className="outline-button full-button" onClick={onPlan}><Plus size={16}/> Plan an outfit</button>
      <div className="aside-divider"/>
      <div className="inspiration-card"><span className="eyebrow">A LITTLE INSPIRATION</span><div className="quote-mark">“</div><p>Style is a way to say who you are without having to speak.</p><small>— RACHEL ZOE</small></div>
      <div className="weather-note"><CloudSun size={18}/><div><strong>Dress for your day</strong><p>Weather-aware outfit ideas are on the way.</p></div></div>
    </aside>
  </div>
}
function Stat({icon:Icon,label,value,note}:any){return <div className="stat-card"><div className="stat-top"><span>{label}</span><Icon size={17}/></div><strong>{value}</strong><small>{note}</small></div>}
function ItemCard({item,onEdit,onDelete}:any){const [menu,setMenu]=useState(false);return <article className="item-card"><div className="item-image"><img src={item.image||'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500'} alt={item.name}/><button className="card-menu" onClick={()=>setMenu(!menu)}><MoreHorizontal size={18}/></button>{menu&&<div className="dropdown"><button onClick={()=>{onEdit();setMenu(false)}}><Pencil size={14}/> Edit piece</button><button onClick={()=>{onDelete();setMenu(false)}}><Trash2 size={14}/> Remove</button></div>}</div><div className="item-meta"><div><strong>{item.name}</strong><small>{item.brand||item.category}</small></div><span className="color-dot" title={item.color} style={{background:colorFor(item.color)}}/></div></article>}
function colorFor(color:string){const map:Record<string,string>={White:'#f8f7f3',Cream:'#e8dfcf',Beige:'#c8b59b',Navy:'#26364c',Blue:'#6685a5',Black:'#292929',Charcoal:'#55565a',Grey:'#a7a7a3',Green:'#64765d',Brown:'#795b45'};return map[color]||'#c5bcae'}
function OutfitCard({outfit,items,onEdit,onFavorite,onPlan,onDelete}:any){const [menu,setMenu]=useState(false);const pieces=outfit.itemIds.map((id:string)=>items.find((i:Clothing)=>i.id===id)).filter(Boolean);return <article className="outfit-card"><div className="outfit-photos">{pieces.slice(0,3).map((p:Clothing)=><img key={p.id} src={p.image} alt={p.name}/>)}{pieces.length===0&&<div className="empty-look">Add pieces to this look</div>}<button className={`favorite-button ${outfit.favorite?'is-favorite':''}`} onClick={onFavorite}><Heart size={17} fill={outfit.favorite?'currentColor':'none'}/></button><button className="card-menu outfit-menu" onClick={()=>setMenu(!menu)}><MoreHorizontal size={18}/></button>{menu&&<div className="dropdown"><button onClick={()=>{onEdit();setMenu(false)}}><Pencil size={14}/> Edit outfit</button><button onClick={()=>{onDelete();setMenu(false)}}><Trash2 size={14}/> Delete</button></div>}</div><div className="outfit-info"><div><span className="eyebrow">{outfit.occasion.toUpperCase()}</span><h3>{outfit.name}</h3><p>{pieces.length} pieces · Your saved look</p></div><div className="outfit-actions"><button className="text-link" onClick={onEdit}>Edit look <ArrowUpRight size={14}/></button><button className="icon-button" onClick={onPlan}><CalendarDays size={17}/></button></div></div></article>}
function CalendarPage({month,setMonth,selectedDate,setSelectedDate,plans,outfits,items,onAdd,onRemove}:any){
  const year=month.getFullYear(),m=month.getMonth(),first=new Date(year,m,1),days=new Date(year,m+1,0).getDate(),offset=(first.getDay()+6)%7
  const selectedPlans=plans.filter((p:Plan)=>p.date===selectedDate)
  const cells=[...Array(offset).fill(null),...Array(days).fill(0).map((_,i)=>i+1)]
  return <div className="calendar-layout"><section className="calendar-panel"><div className="calendar-head"><div><span className="eyebrow">YOUR OUTFIT SCHEDULE</span><h2>{month.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</h2></div><div className="month-arrows"><button onClick={()=>setMonth(new Date(year,m-1,1))}><ChevronLeft size={18}/></button><button onClick={()=>setMonth(new Date(year,m+1,1))}><ChevronRight size={18}/></button></div></div><div className="calendar-grid">{['MON','TUE','WED','THU','FRI','SAT','SUN'].map(d=><div className="weekday" key={d}>{d}</div>)}{cells.map((day:number|null,i:number)=>{const key=day?dateKey(new Date(year,m,day)):'';const has=plans.some((p:Plan)=>p.date===key);return <button key={i} disabled={!day} onClick={()=>day&&setSelectedDate(key)} className={`day-cell ${key===selectedDate?'selected':''} ${key===dateKey(today)?'today':''} ${has?'has-plan':''}`}><span>{day||''}</span>{has&&<i/>}</button>})}</div><div className="calendar-legend"><span><i className="legend-dot selected-dot"/> Selected date</span><span><i className="legend-dot plan-dot"/> Outfit planned</span></div></section>
  <aside className="day-panel"><span className="eyebrow">YOUR DAY</span><h3>{new Date(selectedDate+'T00:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</h3>{selectedPlans.length?selectedPlans.map((p:Plan)=>{const outfit=outfits.find((o:Outfit)=>o.id===p.outfitId);if(!outfit)return null;const pieces=outfit.itemIds.map((id:string)=>items.find((x:Clothing)=>x.id===id)).filter(Boolean);return <div className="day-plan" key={p.id}><div className="day-plan-images">{pieces.slice(0,3).map((x:Clothing)=><img key={x.id} src={x.image} alt=""/>)}</div><strong>{outfit.name}</strong><small>{outfit.occasion}</small>{p.note&&<p>{p.note}</p>}<button className="remove-plan" onClick={()=>onRemove(p.id)}>Remove plan</button></div>}) : <div className="day-empty"><CalendarDays size={26}/><strong>No outfit planned</strong><p>Pick a look from your collection and give this day a little head start.</p></div>}<button className="primary-button full-button" onClick={onAdd} disabled={!outfits.length}><Plus size={16}/> Add an outfit</button></aside></div>
}
function EmptyState({title,text,action,onClick}:any){return <div className="empty-state"><div className="empty-icon"><ShirtIcon size={23}/></div><h3>{title}</h3><p>{text}</p><button className="primary-button" onClick={onClick}><Plus size={16}/>{action}</button></div>}
function Modal({title,subtitle,onClose,children,wide=false}:any){return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><div className={`modal ${wide?'modal-wide':''}`}><div className="modal-head"><div><h2>{title}</h2><p>{subtitle}</p></div><button className="icon-button" onClick={onClose}><X size={19}/></button></div>{children}</div></div>}
