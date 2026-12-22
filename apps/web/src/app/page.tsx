"use client";

import { useMemo, useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import type { Session } from "@supabase/supabase-js";

type Item = { id: string; name: string; checked: boolean };
type RecipeResponse = { recipe?: { title: string; servings: number; ingredients: {name:string;quantity:number;unit:string}[] }; error?: string; source?: string };

const stores = ["ALDI","Walmart","Publix","Costco","Target","Trader Joe's","Whole Foods"];

export default function Home() {
  const [session,setSession] = useState<Session|null>(null);
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [authMessage,setAuthMessage] = useState("");
  const [authBusy,setAuthBusy] = useState(false);
  useEffect(()=>{
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,value)=>setSession(value));
    return ()=>subscription.unsubscribe();
  },[]);
  async function authenticate(signup:boolean){
    setAuthBusy(true); setAuthMessage("");
    try {
      const result=signup ? await supabase.auth.signUp({email,password}) : await supabase.auth.signInWithPassword({email,password});
      setAuthMessage(result.error?.message || (result.data.session ? "Signed in." : "Check your email to confirm your account."));
      setPassword("");
    } catch(e){setAuthMessage(e instanceof Error?e.message:"Authentication failed.");}
    finally{setAuthBusy(false);}
  }
  const [tab,setTab] = useState("Overview");
  const [period,setPeriod] = useState("Weekly");
  const [budget,setBudget] = useState("65");
  const [store,setStore] = useState("ALDI");
  const [favorites,setFavorites] = useState<string[]>(["ALDI","Walmart","Publix"]);
  const [items,setItems] = useState<Item[]>([
    {id:"1",name:"Chicken thighs",checked:false},{id:"2",name:"Eggs",checked:false},
    {id:"3",name:"Black beans",checked:false},{id:"4",name:"Brown rice",checked:false},
    {id:"5",name:"Greek yogurt",checked:false},{id:"6",name:"Frozen broccoli",checked:false}
  ]);
  const [newItem,setNewItem] = useState("");
  const [dish,setDish] = useState("");
  const [servings,setServings] = useState(2);
  const [recipe,setRecipe] = useState<RecipeResponse["recipe"]>();
  const [recipeError,setRecipeError] = useState("");
  const [recipeSource,setRecipeSource] = useState("");
  const [loading,setLoading] = useState(false);
  const completed = items.filter(i=>i.checked).length;
  const progress = useMemo(()=>items.length ? Math.round(completed/items.length*100) : 0,[items,completed]);

  function addItem(name:string) {
    const clean = name.trim();
    if (!clean) return;
    setItems(old=>[...old,{id:crypto.randomUUID(),name:clean,checked:false}]);
    setNewItem("");
  }
  async function searchRecipe() {
    setLoading(true); setRecipeError(""); setRecipe(undefined);
    try {
      const response = await fetch("/api/recipes", {
        method:"POST",headers:{"Content-Type":"application/json",...(session?.access_token ? {Authorization:`Bearer ${session.access_token}`} : {})},
        body:JSON.stringify({dish,servings})
      });
      const data:RecipeResponse = await response.json();
      if (!response.ok || !data.recipe) throw new Error(data.error || "Unable to generate recipe.");
      setRecipe(data.recipe); setRecipeSource(data.source || "");
    } catch (e) { setRecipeError(e instanceof Error ? e.message : "Recipe request failed."); }
    finally { setLoading(false); }
  }
  function addRecipe() {
    if (!recipe) return;
    const existing = new Set(items.map(i=>i.name.toLowerCase()));
    const additions = recipe.ingredients.filter(i=>!existing.has(i.name.toLowerCase()))
      .map(i=>({id:crypto.randomUUID(),name:`${i.name} — ${i.quantity} ${i.unit}`,checked:false}));
    setItems(old=>[...old,...additions]); setTab("Lists");
  }

  return <main className="shell">
    <header className="topbar">
      <div className="brand"><div className="logo">🛒</div><div>SmartCart AI<div className="small">Plan smarter. Shop cheaper. Eat better.</div></div></div>
      <span className="pill">Foundation v0.1</span>
    </header>

    <section className="panel">
      <h2>Account connection</h2>
      {session ? <><p>Signed in as {session.user.email}</p><button className="secondary" onClick={async()=>{const {error}=await supabase.auth.signOut();setAuthMessage(error?.message||"Signed out.");}}>Sign out</button></> : <>
      <input type="email" aria-label="Email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)}/>
      <input type="password" aria-label="Password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)}/>
      <div className="row"><button className="primary" disabled={authBusy||!email||!password} onClick={()=>authenticate(false)}>Sign in</button><button className="secondary" disabled={authBusy||!email||password.length<8} onClick={()=>authenticate(true)}>Create account</button></div></>}
      <p role="status">{authMessage}</p><p className="small">Account integration preview. Grocery data is still local and not associated with the account.</p>
    </section>
    <section className="hero">
      <div><h1>Your grocery life, organized.</h1><p>Plan meals, manage budgets, and build smarter shopping lists.</p></div>
      <div><div className="small" style={{color:"#d4e5db"}}>CURRENT PLAN</div><strong style={{fontSize:24}}>Demo / Free</strong></div>
    </section>

    <nav className="tabs" aria-label="Main navigation">
      {["Overview","Lists","AI Meals","Stores","Progress"].map(t=><button key={t} className={tab===t?"active":""} onClick={()=>setTab(t)}>{t}</button>)}
    </nav>

    {tab==="Overview" && <>
      <div className="stats">
        <div className="stat"><strong>{items.length}</strong><span>Grocery items</span></div>
        <div className="stat"><strong>{completed}</strong><span>Completed</span></div>
        <div className="stat"><strong>{progress}%</strong><span>Shopping progress</span></div>
      </div>
      <div className="grid2">
        <section className="panel">
          <h2>Shopping plan</h2>
          <div className="row">{["Daily","Weekly","Monthly"].map(p=><button className={period===p?"primary":"secondary"} key={p} onClick={()=>setPeriod(p)}>{p}</button>)}</div>
          <p className="small">Set a {period.toLowerCase()} spending target.</p>
          <input aria-label="Budget in dollars" type="number" min="0" value={budget} onChange={e=>setBudget(e.target.value)} />
        </section>
        <section className="panel">
          <h2>Preferred store</h2>
          <select value={store} onChange={e=>setStore(e.target.value)}>{stores.map(s=><option key={s}>{s}</option>)}</select>
          <p className="small">Store selection is saved in this demo session. Live store data is not connected.</p>
        </section>
      </div>
    </>}

    {tab==="Lists" && <section className="panel">
      <h2>{period} grocery list</h2>
      <div className="row" style={{marginBottom:12}}>
        <input value={newItem} onChange={e=>setNewItem(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addItem(newItem)} placeholder="Add a grocery item..." />
        <button className="primary" onClick={()=>addItem(newItem)}>Add</button>
      </div>
      <div className="small">{completed} of {items.length} completed</div>
      <div style={{height:8,background:"#e7eee9",borderRadius:99,marginTop:8,overflow:"hidden"}}><div style={{height:"100%",width:`${progress}%`,background:"#27865b"}} /></div>
      <div className="list">{items.map(item=><div className={`item ${item.checked?"done":""}`} key={item.id}>
        <input style={{width:18}} type="checkbox" checked={item.checked} onChange={e=>setItems(old=>old.map(i=>i.id===item.id?{...i,checked:e.target.checked}:i))}/>
        <label>{item.name}</label><button className="secondary" onClick={()=>setItems(old=>old.filter(i=>i.id!==item.id))}>Remove</button>
      </div>)}</div>
    </section>}

    {tab==="AI Meals" && <section className="panel">
      <h2>AI dish-to-shopping-list</h2>
      <p className="muted">Search a dish and generate a measured ingredient list. Starter recipes are available to everyone. Live AI is available to the signed-in project owner during testing.</p>
      <div className="grid2">
        <div><label className="small">Dish name</label><input value={dish} onChange={e=>setDish(e.target.value)} placeholder="e.g. Chicken tacos" /></div>
        <div><label className="small">Servings</label><select value={servings} onChange={e=>setServings(Number(e.target.value))}>{[1,2,4,6,8,10,12].map(n=><option value={n} key={n}>{n} servings</option>)}</select></div>
      </div>
      <button className="primary" style={{marginTop:12}} disabled={loading||!dish.trim()} onClick={searchRecipe}>{loading?"Generating...":"Find ingredients"}</button>
      {recipeError && <p role="alert" className="small">{recipeError}</p>}
      {recipe && <div style={{marginTop:18}}>
        <h3>{recipe.title} · {recipe.servings} servings</h3>
        <p className="small">{recipeSource === "openai" ? "AI-generated estimate — review ingredients before shopping." : "Starter catalogue — estimated ingredients."}</p>
        <div className="list">{recipe.ingredients.map(i=><div className="item" key={i.name}><span>{i.name}</span><span className="muted">{i.quantity} {i.unit}</span></div>)}</div>
        <button className="primary" style={{marginTop:12}} onClick={addRecipe}>Add ingredients to grocery list</button>
      </div>}
    </section>}

    {tab==="Stores" && <section className="panel">
      <h2>Favorite grocery stores</h2>
      <p className="muted">Select stores you want to compare when retailer integrations become available.</p>
      <div className="list">{stores.map(s=><div className="item" key={s}><label>{s}</label><input style={{width:20}} type="checkbox" checked={favorites.includes(s)} onChange={e=>setFavorites(old=>e.target.checked?[...old,s]:old.filter(x=>x!==s))}/></div>)}</div>
      <p className="small">Selected: {favorites.join(", ") || "None"}</p>
      <p className="small">No live prices or retailer inventory are represented in this build.</p>
    </section>}

    {tab==="Progress" && <section className="panel">
      <h2>Shopping progress</h2>
      <div className="stats">
        <div className="stat"><strong>{progress}%</strong><span>List completion</span></div>
        <div className="stat"><strong>{completed}</strong><span>Items checked</span></div>
        <div className="stat"><strong>{items.length-completed}</strong><span>Items remaining</span></div>
      </div>
      <h3>Budget target</h3><p className="muted">${budget || "0"} per {period.toLowerCase()} · Target only, not actual spend.</p>
    </section>}

    <footer className="small" style={{marginTop:24}}>SmartCart AI · Prototype foundation. Data currently lives in this browser session only.</footer>
  </main>;
}
