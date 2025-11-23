const API = 'http://localhost:5000/api';
const token = () => localStorage.getItem('giardino_token');

const lemonGrid = document.getElementById('lemonGrid');
const listView = document.getElementById('listView');
const graphView = document.getElementById('graphView');

document.getElementById('backHome').addEventListener('click', ()=> location.href='home.html');
document.getElementById('viewLemons').addEventListener('click', ()=> toggleView('lemons'));
document.getElementById('viewList').addEventListener('click', ()=> toggleView('list'));
document.getElementById('viewGraph').addEventListener('click', ()=> toggleView('graph'));
document.getElementById('newNote').addEventListener('click', ()=> location.href = 'index.html'); // opens editor

async function fetchNotes(){
  const res = await fetch(API + '/notes', {
    headers: { 'Authorization': 'Bearer ' + token() }
  });
  if(res.status === 401){
    alert('Please login to see your notes.');
    location.href = 'home.html';
    return [];
  }
  const data = await res.json();
  return data;
}

async function render(){
  const notes = await fetchNotes();
  renderLemons(notes);
  renderList(notes);
  renderGraph(notes);
}

function renderLemons(notes){
  lemonGrid.innerHTML = '';
  notes.forEach(n => {
    if(n.isLetter) return; // skip letters in garden
    const c = document.createElement('div'); c.className = 'lemon-card';
    const img = document.createElement('img'); img.src = 'assets/lemon.png';
    const label = document.createElement('div'); label.className='note-label'; label.textContent = n.title || 'Untitled';
    c.appendChild(img); c.appendChild(label);
    c.addEventListener('click', ()=> location.href = `index.html?id=${n._id}`);
    lemonGrid.appendChild(c);
  });
}

function renderList(notes){
  listView.innerHTML = '';
  notes.forEach(n => {
    const row = document.createElement('div'); row.className='list-item';
    const thumb = document.createElement('div'); thumb.style.width='80px'; thumb.style.height='60px';
    if(n.thumbnail){ const im = document.createElement('img'); im.src=n.thumbnail; im.style.width='80px'; im.style.height='60px'; im.style.objectFit='cover'; thumb.appendChild(im); }
    const meta = document.createElement('div'); meta.innerHTML = `<div style="font-weight:700">${n.title}</div><div style="opacity:.8;font-size:13px">${(n.tags||[]).join(', ')}</div>`;
    row.appendChild(thumb); row.appendChild(meta);
    row.addEventListener('click', ()=> location.href=`index.html?id=${n._id}`);
    listView.appendChild(row);
  });
}

function toggleView(view){
  lemonGrid.style.display = view === 'lemons' ? 'flex' : 'none';
  listView.classList.toggle('hidden', view !== 'list');
  graphView.classList.toggle('hidden', view !== 'graph');
}

/* ---------------- Graph (d3) connect by tags ---------------- */
function renderGraph(notes){
  graphView.innerHTML = ''; // clear
  // build nodes & links
  const nodes = notes.map(n=> ({ id:n._id, title: n.title || 'Untitled' }));
  const links = [];
  for(let i=0;i<notes.length;i++){
    for(let j=i+1;j<notes.length;j++){
      const a = notes[i], b = notes[j];
      const shared = (a.tags||[]).some(t => (b.tags||[]).includes(t));
      if(shared) links.push({ source: a._id, target: b._id });
    }
  }

  // D3 force layout
  const width = graphView.clientWidth || window.innerWidth;
  const height = graphView.clientHeight || 600;
  const svg = d3.select(graphView).append('svg').attr('width', width).attr('height', height);

  const link = svg.append('g').selectAll('line').data(links).enter().append('line').attr('stroke','#ffffff66').attr('stroke-width',1.5);
  const node = svg.append('g').selectAll('circle').data(nodes).enter().append('circle').attr('r',10).attr('fill','#F4D35E').call(drag(simulation));

  const label = svg.append('g').selectAll('text').data(nodes).enter().append('text').text(d=>d.title).attr('font-size',12).attr('fill','#222').attr('dx',12).attr('dy',4);

  const simulation = d3.forceSimulation(nodes)
    .force('link', d3.forceLink(links).id(d=>d.id).distance(120))
    .force('charge', d3.forceManyBody().strength(-220))
    .force('center', d3.forceCenter(width/2, height/2));

  simulation.on('tick', () => {
    link.attr('x1', d=>d.source.x).attr('y1', d=>d.source.y).attr('x2', d=>d.target.x).attr('y2', d=>d.target.y);
    node.attr('cx', d=>d.x).attr('cy', d=>d.y);
    label.attr('x', d=>d.x).attr('y', d=>d.y);
  });

  function drag(sim){
    return d3.drag()
      .on('start', (event, d) => { if(!event.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
      .on('drag', (event, d) => { d.fx = event.x; d.fy = event.y; })
      .on('end', (event, d) => { if(!event.active) sim.alphaTarget(0); d.fx = null; d.fy = null; });
  }
}

/* initial */
toggleView('lemons');
render();
