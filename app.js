function val(id){return document.getElementById(id).value.trim();}
function checkedValues(cls){return [...document.querySelectorAll('input.'+cls+':checked')].map(c=>c.value);}
function resetAll(){document.querySelectorAll('input[type=checkbox]').forEach(c=>c.checked=false);
  document.querySelectorAll('input[type=text],input[type=number]').forEach(i=>i.value='');
  document.getElementById('modality').value='US';
  document.getElementById('summary').value='';
  document.getElementById('suggestion').textContent='In attesa di input…';
}
function computeHeuristic(){
  const us = checkedValues('us');
  const mri = checkedValues('mri');
  const extent = checkedValues('extent');
  let score = 0, depth = 0, extra = 0;
  const strongUS = ['Vasi “bridging” utero-vescicali','Interruzione parete vescicale','Uterine bulge'];
  const strongMRI = ['Bande T2 ipointense','Uterine bulge','Estensione nei tessuti perivescicali/vescica','Massa esofitica'];
  us.forEach(v=>{ score += 1; if (strongUS.includes(v)) score += 1; if (v.includes('miometrio')||v.includes('interfaccia')) depth += 1; if (v.includes('vescic')) extra += 2; });
  mri.forEach(v=>{ score += 1; if (strongMRI.includes(v)) score += 1; if (v.includes('miometrio')||v.includes('interfaccia')) depth += 1; if (v.includes('vesc')||v.includes('esofitica')) extra += 2; });
  if (extent.some(e=>e.includes('interruzione miometriale'))) depth += 2;
  if (extent.some(e=>e.includes('sierosa'))) depth += 2;
  if (extent.some(e=>e.includes('vescicale'))) extra += 3;
  let category = 'Basso sospetto di PAS';
  let stage = '—';
  if (score >= 2) category = 'Sospetto PAS';
  if (score >= 4) category = 'Alta probabilità di PAS';
  if (extra >= 3){ stage = 'Percreta (sospetta)'; }
  else if (depth >= 3){ stage = 'Increta (sospetta)'; }
  else if (score >= 2){ stage = 'Accreta (sospetta)'; }
  const txt = `${category}${stage !== '—' ? ' · ' + stage : ''}`;
  document.getElementById('suggestion').textContent = txt;
  return {category, stage};
}
function buildSummary(){
  const patient = val('patient') || '—';
  const age = val('age') || '—';
  const ga = val('ga') || '—';
  const modality = val('modality');
  const rfs = checkedValues('rf');
  const us = checkedValues('us');
  const mri = checkedValues('mri');
  const {category, stage} = computeHeuristic();
  const lines = [];
  lines.push(`Paziente: ${patient}. Età: ${age} anni. EG: ${ga} sett. Modalità: ${modality}.`);
  if (rfs.length){ lines.push(`Fattori di rischio: ${rfs.join(', ')}.`); }
  if (us.length){ lines.push(`Reperti US: ${us.join('; ')}.`); }
  if (mri.length){ lines.push(`Reperti RM: ${mri.join('; ')}.`); }
  lines.push(`Impressione (qualitativa): ${category}${stage !== '—' ? '; verosimile ' + stage : ''}.`);
  lines.push('Si consiglia discussione in team multidisciplinare (ostetricia, anestesia, chirurgia, radiologia interventistica) e pianificazione del parto in centro esperto quando indicato.');
  lines.push('Nota: la presente bozza ha finalità educative e non sostituisce linee guida/PDTA locali.');
  document.getElementById('summary').value = lines.join('\n');
}
document.getElementById('btn-generate').addEventListener('click', buildSummary);
document.getElementById('btn-copy').addEventListener('click', ()=>{
  const ta = document.getElementById('summary');
  ta.select(); ta.setSelectionRange(0, 99999);
  document.execCommand('copy');
});
document.getElementById('btn-print').addEventListener('click', ()=>window.print());
document.getElementById('btn-reset').addEventListener('click', resetAll);
document.querySelectorAll('input[type=checkbox]').forEach(el=>el.addEventListener('change', computeHeuristic));
