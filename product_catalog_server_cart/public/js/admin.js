const api = '/api/products';
const form = document.getElementById('product-form');
const list = document.getElementById('product-list');
const preview = document.getElementById('preview');
const cancelBtn = document.getElementById('cancel-edit');
async function fetchProducts(){ const r = await fetch(api); return r.json(); }
function el(tag, attrs={}, children=[]){ const e=document.createElement(tag); Object.entries(attrs).forEach(([k,v])=>{ if(k==='html') e.innerHTML=v; else e.setAttribute(k,v); }); children.forEach(c=>e.appendChild(c)); return e; }
async function renderList(){ const products = await fetchProducts(); list.innerHTML=''; products.forEach(p=>{ const row=el('div',{class:'row'}); const img=el('img',{src:p.imageUrl||'/css/placeholder.png',width:100,height:70}); const meta=el('div',{},[el('div',{html:`<strong>${p.name}</strong>`}), el('div',{html:`₹${p.price} • ${p.category||'Uncategorized'}`})]); const actions=el('div',{},[]); const edit=el('button',{type:'button'},[document.createTextNode('Edit')]); const del=el('button',{type:'button',class:'secondary'},[document.createTextNode('Delete')]); edit.onclick=()=>startEdit(p); del.onclick=()=>deleteProduct(p._id); actions.appendChild(edit); actions.appendChild(del); row.appendChild(img); row.appendChild(meta); row.appendChild(actions); list.appendChild(row); }); }
function resetForm(){ form.reset(); document.getElementById('product-id').value=''; preview.src='/css/placeholder.png'; cancelBtn.style.display='none'; }
function startEdit(p){ document.getElementById('product-id').value=p._id; document.getElementById('name').value=p.name; document.getElementById('price').value=p.price; document.getElementById('category').value=p.category||''; document.getElementById('imageUrl').value=p.imageUrl||''; preview.src=p.imageUrl||'/css/placeholder.png'; cancelBtn.style.display='inline-block'; }
document.getElementById('imageUrl').addEventListener('input', e=> preview.src = e.target.value || '/css/placeholder.png');
document.getElementById('image').addEventListener('change', e=>{ const f=e.target.files[0]; if(!f) return; preview.src=URL.createObjectURL(f); });
form.addEventListener('submit', async e=>{ e.preventDefault(); const id=document.getElementById('product-id').value; const name=document.getElementById('name').value; const price=document.getElementById('price').value; const category=document.getElementById('category').value; const file=document.getElementById('image').files[0]; const imageUrl=document.getElementById('imageUrl').value; const fd=new FormData(); fd.append('name',name); fd.append('price',price); fd.append('category',category); if(file) fd.append('image',file); else fd.append('imageUrl',imageUrl||''); if(id){ const res=await fetch(api+'/'+id,{method:'PUT',body:fd}); if(res.ok) { resetForm(); renderList(); } } else { const res=await fetch(api,{method:'POST',body:fd}); if(res.ok){ resetForm(); renderList(); } } });
async function deleteProduct(id){ if(!confirm('Delete product?')) return; await fetch(api+'/'+id,{method:'DELETE'}); renderList(); }
cancelBtn.addEventListener('click', resetForm);
window.addEventListener('DOMContentLoaded', renderList);
