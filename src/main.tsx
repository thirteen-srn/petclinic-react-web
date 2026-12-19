import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

interface Pet { id: number; name: string; birthDate: string; type: { name: string } }
interface Owner { id: number; firstName: string; lastName: string; address: string; city: string; telephone: string; pets: Pet[] }
interface Vet { id: number; firstName: string; lastName: string; specialties: { name: string }[] }
interface OwnerFields { firstName: string; lastName: string; address: string; city: string; telephone: string }
const emptyOwner: OwnerFields = { firstName: '', lastName: '', address: '', city: '', telephone: '' };
const labels: Record<keyof OwnerFields, string> = { firstName: '名字', lastName: '姓氏', address: '地址', city: '城市', telephone: '电话' };

function endpoint(path: string) { return new URL(`api/${path}`, document.baseURI).toString(); }
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(endpoint(path), { ...options, headers: { Accept: 'application/json', ...options?.headers } });
  if (!response.ok) throw new Error(`请求失败（HTTP ${response.status}）`);
  return response.json() as Promise<T>;
}

function App() {
  const [owners, setOwners] = useState<Owner[]>([]);
  const [vets, setVets] = useState<Vet[]>([]);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'owners' | 'vets'>('owners');
  const [selected, setSelected] = useState<Owner | null>(null);
  const [draft, setDraft] = useState<OwnerFields>(emptyOwner);
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadOwners(lastName = '') {
    setLoading(true); setError(''); setSelected(null);
    try {
      const response = await fetch(endpoint(`owners${lastName ? `?lastName=${encodeURIComponent(lastName)}` : ''}`));
      if (response.status === 404) { setOwners([]); return; }
      if (!response.ok) throw new Error(`请求失败（HTTP ${response.status}）`);
      setOwners(await response.json() as Owner[]);
    } catch (failure) { setError(String(failure)); }
    finally { setLoading(false); }
  }
  async function loadVets() {
    setLoading(true); setError('');
    try { setVets(await request<Vet[]>('vets')); }
    catch (failure) { setError(String(failure)); }
    finally { setLoading(false); }
  }
  useEffect(() => { void loadOwners(); }, []);

  async function createOwner(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setNotice('');
    try {
      const owner = await request<Owner>('owners', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(draft) });
      setAdding(false); setDraft(emptyOwner); setQuery('');
      await loadOwners(); setSelected(owner); setNotice(`已新增 ${owner.firstName} ${owner.lastName}`);
    } catch (failure) { setError(`${String(failure)}。请确认接口允许写入。`); }
  }

  return <div className="shell">
    <aside><div className="brand"><span className="mark">✚</span><div>PetClinic<small>宠物诊所管理</small></div></div><nav aria-label="业务导航">
      <button className={tab === 'owners' ? 'active' : ''} onClick={() => { setTab('owners'); void loadOwners(query); }}>宠物主人</button>
      <button className={tab === 'vets' ? 'active' : ''} onClick={() => { setTab('vets'); setSelected(null); setAdding(false); void loadVets(); }}>兽医</button>
    </nav><div className="aside-foot">React · Spring Boot</div></aside>
    <main><header><div><p className="eyebrow">诊所业务</p><h1>{tab === 'owners' ? '宠物主人' : '兽医团队'}</h1><p>通过 REST API 实时查询诊所业务数据</p></div>{tab === 'owners' && <button className="primary" onClick={() => { setAdding(!adding); setSelected(null); }}>{adding ? '取消新增' : '+ 新增主人'}</button>}</header>
      {error && <p role="alert" className="error">{error}</p>}{notice && <p role="status" className="notice">{notice}</p>}
      {adding && <form className="panel form" onSubmit={createOwner}><h2>新增宠物主人</h2><div className="fields">{(Object.keys(labels) as (keyof OwnerFields)[]).map(key => <label key={key}>{labels[key]}<input required value={draft[key]} onChange={event => setDraft(old => ({ ...old, [key]: event.target.value }))} /></label>)}</div><button className="primary" type="submit">保存主人</button></form>}
      <section className="panel"><div className="panel-header"><div><h2>{tab === 'owners' ? '主人列表' : '兽医列表'}</h2><small>{tab === 'owners' ? owners.length : vets.length} 条记录</small></div>{tab === 'owners' && <form className="search" onSubmit={event => { event.preventDefault(); void loadOwners(query); }}><input aria-label="按姓氏搜索" placeholder="按姓氏搜索，例如 Davis" value={query} onChange={event => setQuery(event.target.value)} /><button className="primary" type="submit">搜索</button><button type="button" onClick={() => { setQuery(''); void loadOwners(); }}>清空</button></form>}</div>
      {loading ? <p className="empty">正在读取数据…</p> : tab === 'owners' ? <div className="table-wrap"><table><thead><tr><th>姓名</th><th>城市</th><th>电话</th><th>宠物数</th><th>操作</th></tr></thead><tbody>{owners.map(owner => <tr key={owner.id}><td><strong>{owner.firstName} {owner.lastName}</strong></td><td>{owner.city}</td><td>{owner.telephone}</td><td>{owner.pets?.length ?? 0}</td><td><button className="link" onClick={() => { setSelected(owner); setAdding(false); }}>详情</button></td></tr>)}</tbody></table>{owners.length === 0 && <p className="empty">没有符合条件的主人</p>}</div> : <div className="table-wrap"><table><thead><tr><th>姓名</th><th>专业</th></tr></thead><tbody>{vets.map(vet => <tr key={vet.id}><td><strong>{vet.firstName} {vet.lastName}</strong></td><td>{vet.specialties?.map(item => item.name).join('、') || '全科'}</td></tr>)}</tbody></table></div>}
      </section>
      {selected && <section className="panel detail"><div className="panel-header"><div><h2>{selected.firstName} {selected.lastName}</h2><small>{selected.address} · {selected.city} · {selected.telephone}</small></div><button onClick={() => setSelected(null)}>关闭</button></div><h3>宠物</h3>{selected.pets?.length ? <ul>{selected.pets.map(pet => <li key={pet.id}><strong>{pet.name}</strong> · {pet.type?.name} · {pet.birthDate}</li>)}</ul> : <p>尚无宠物记录</p>}</section>}
    </main>
  </div>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
