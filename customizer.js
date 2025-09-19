// js/customizer.js
// This script powers shop.html preview and color management.

const canvas = document.getElementById('shop-canvas');
const ctx = canvas.getContext('2d');

const shapeSelect = document.getElementById('shape-select');
const archSelect  = document.getElementById('arch-select');
const colorPicker = document.getElementById('color-picker');
const addColorBtn = document.getElementById('add-color');
const resetColors = document.getElementById('reset-colors');
const colorChips = document.getElementById('color-chips');
const downloadBtn = document.getElementById('download-design');

const state = {
  colors: ['#ff6fa3','#ffd166'],
  shape: 'round',
  arch: 'classic'
};

function drawBackground(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  // subtle background
  ctx.fillStyle = '#fff';
  ctx.fillRect(0,0,canvas.width,canvas.height);
}

function balloonShapePath(x,y,shape,size){
  ctx.beginPath();
  if(shape === 'round'){
    ctx.ellipse(x,y,size*0.9,size,0,0,Math.PI*2);
  } else if(shape === 'heart'){
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - size, y - size, x - size, y + size*0.2, x, y + size*0.9);
    ctx.bezierCurveTo(x + size, y + size*0.2, x + size, y - size, x, y);
  } else if(shape === 'star'){
    const spikes = 5, outer=size, inner=size*0.45;
    let rot = Math.PI/2*3, cx=x, cy=y;
    let step = Math.PI / spikes;
    ctx.moveTo(cx, cy - outer);
    for(let i=0;i<spikes;i++){
      ctx.lineTo(cx + Math.cos(rot)*outer, cy + Math.sin(rot)*outer); rot += step;
      ctx.lineTo(cx + Math.cos(rot)*inner, cy + Math.sin(rot)*inner); rot += step;
    }
    ctx.closePath();
  }
  ctx.closePath();
}

function drawClassic(){
  const cx = canvas.width/2, cy = canvas.height-20, R = Math.min(canvas.width,canvas.height) * 0.5;
  const count = 24;
  for(let i=0;i<count;i++){
    const t = Math.PI * (i/(count-1));
    const x = cx + Math.cos(Math.PI + t) * R;
    const y = cy + Math.sin(Math.PI + t) * R;
    ctx.fillStyle = state.colors[i % state.colors.length];
    balloonShapePath(x, y-40, state.shape, 22);
    ctx.fill();
  }
}

function drawSpiral(){
  const y = canvas.height * 0.72;
  const startX = 60, endX = canvas.width-60;
  const count = 26;
  for(let i=0;i<count;i++){
    const x = startX + (endX-startX)*(i/(count-1));
    const color = state.colors[i % state.colors.length];
    ctx.fillStyle = color;
    const offset = (i%2? -20 : 20);
    balloonShapePath(x, y+offset-30, state.shape, 20);
    ctx.fill();
  }
}

function drawOrganic(){
  for(let i=0;i<22;i++){
    const x = 80 + Math.random() * (canvas.width - 160);
    const y = 80 + Math.random() * (canvas.height - 150);
    const s = 16 + Math.random()*20;
    ctx.fillStyle = state.colors[i % state.colors.length];
    balloonShapePath(x,y,state.shape,s);
    ctx.fill();
  }
}

function drawGarland(){
  const baseX = 120, baseY = canvas.height-30, R = canvas.height*0.9;
  const count = 20;
  for(let i=0;i<count;i++){
    const t = (i/(count-1)) * Math.PI * 0.9;
    const x = baseX + Math.cos(Math.PI/2 + t) * R;
    const y = baseY + Math.sin(Math.PI/2 + t) * R;
    ctx.fillStyle = state.colors[i % state.colors.length];
    balloonShapePath(x,y,state.shape,20);
    ctx.fill();
  }
}

function renderPreview(){
  drawBackground();
  // Title stamp
  ctx.fillStyle = '#fff';
  ctx.fillRect(12,12,300,50);
  ctx.fillStyle = '#d63384';
  ctx.font = 'bold 18px Arial';
  ctx.fillText("Hanaa's Balloons Shop", 22,44);

  // Draw selected arch
  if(state.arch === 'classic') drawClassic();
  else if(state.arch === 'spiral') drawSpiral();
  else if(state.arch === 'organic') drawOrganic();
  else if(state.arch === 'garland') drawGarland();

  // caption
  ctx.fillStyle = '#444';
  ctx.font = '14px Arial';
  ctx.fillText('Shape: ' + state.shape + '   •   Arch: ' + state.arch, 18, canvas.height - 18);
}

// color chips
function renderChips(){
  colorChips.innerHTML = '';
  state.colors.forEach((c, idx) => {
    const div = document.createElement('div');
    div.className = 'chip';
    div.innerHTML = `<span class="dot" style="background:${c}"></span><span>${c.toUpperCase()}</span><button data-i="${idx}" aria-label="remove">✕</button>`;
    div.querySelector('button').addEventListener('click', () => {
      state.colors.splice(idx,1);
      if(state.colors.length === 0) state.colors.push('#ff6fa3');
      renderChips(); renderPreview();
    });
    // drag reorder
    div.draggable = true;
    div.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/plain', idx));
    div.addEventListener('dragover', (e) => e.preventDefault());
    div.addEventListener('drop', (e) => {
      e.preventDefault();
      const from = +e.dataTransfer.getData('text/plain');
      const to = idx;
      const [m] = state.colors.splice(from,1);
      state.colors.splice(to,0,m);
      renderChips(); renderPreview();
    });
    colorChips.appendChild(div);
  });
}

addColorBtn.addEventListener('click', () => {
  if(state.colors.length >= 5) return alert('You can add up to 5 colors');
  state.colors.push(colorPicker.value);
  renderChips(); renderPreview();
});

resetColors.addEventListener('click', () => {
  state.colors = ['#ff6fa3','#ffd166'];
  renderChips(); renderPreview();
});

shapeSelect.addEventListener('change', () => { state.shape = shapeSelect.value; renderPreview(); });
archSelect.addEventListener('change', () => { state.arch = archSelect.value; renderPreview(); });

downloadBtn.addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'hanaa-design.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
});

// initial render
renderChips();
renderPreview();

// redraw on window resize to keep canvas crisp
window.addEventListener('resize', () => {
  // keep canvas element size constant in CSS, not scaling here; can be improved if needed
  renderPreview();
});
