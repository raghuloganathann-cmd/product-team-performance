// ---- Sample data (replace with your own / API) ----
const sprints = [
  {name:"S1",planned:38,done:31},{name:"S2",planned:40,done:36},{name:"S3",planned:42,done:40},
  {name:"S4",planned:45,done:39},{name:"S5",planned:44,done:43},{name:"S6",planned:46,done:45}
];
const members = [
  {name:"Aarav Sharma",team:"Growth",role:"Product Manager",done:24,planned:26,cycle:3.2,bugs:2},
  {name:"Priya Reddy",team:"Growth",role:"Designer",done:19,planned:20,cycle:2.8,bugs:0},
  {name:"Rohan Mehta",team:"Platform",role:"Engineer",done:31,planned:36,cycle:4.1,bugs:5},
  {name:"Sneha Iyer",team:"Platform",role:"Engineer",done:28,planned:30,cycle:3.5,bugs:3},
  {name:"Karan Patel",team:"Payments",role:"Engineer",done:22,planned:28,cycle:5.0,bugs:6},
  {name:"Divya Nair",team:"Payments",role:"QA Lead",done:34,planned:35,cycle:2.4,bugs:1},
  {name:"Vikram Rao",team:"Growth",role:"Engineer",done:27,planned:29,cycle:3.8,bugs:4}
];

const $ = id => document.getElementById(id);
let sortKey = "name", sortDir = 1;

// Team filter
const teams = ["All teams", ...new Set(members.map(m => m.team))];
$("team").innerHTML = teams.map(t => `<option>${t}</option>`).join("");
$("team").onchange = render;

document.querySelectorAll("th").forEach(th => th.onclick = () => {
  const k = th.dataset.k;
  sortDir = sortKey === k ? -sortDir : 1;
  sortKey = k; render();
});

const avg = a => a.length ? a.reduce((s,x)=>s+x,0)/a.length : 0;

function render(){
  const t = $("team").value;
  const list = members.filter(m => t === "All teams" || m.team === t)
    .map(m => ({...m, rate: Math.round(m.done/m.planned*100)}));

  // KPIs
  const totalDone = list.reduce((s,m)=>s+m.done,0);
  const totalPlan = list.reduce((s,m)=>s+m.planned,0);
  const rate = totalPlan ? Math.round(totalDone/totalPlan*100) : 0;
  const last = sprints[sprints.length-1], prev = sprints[sprints.length-2];
  const velDelta = last.done - prev.done;
  const kpis = [
    {label:"Sprint completion", val:rate+"%", delta:"vs plan "+totalDone+"/"+totalPlan, cls:rate>=85?"up":"down"},
    {label:"Velocity (last sprint)", val:last.done, delta:(velDelta>=0?"▲ ":"▼ ")+Math.abs(velDelta)+" vs previous", cls:velDelta>=0?"up":"down"},
    {label:"Avg cycle time", val:avg(list.map(m=>m.cycle)).toFixed(1)+" d", delta:"per task", cls:""},
    {label:"Open bugs", val:list.reduce((s,m)=>s+m.bugs,0), delta:list.length+" members", cls:""}
  ];
  $("kpis").innerHTML = kpis.map(k => `<div class="card kpi"><div class="label">${k.label}</div><div class="val">${k.val}</div><div class="delta ${k.cls}">${k.delta}</div></div>`).join("");

  // Chart
  const max = Math.max(...sprints.map(s=>s.planned));
  $("chart").innerHTML = sprints.map(s => `<div class="col"><div class="bars">
    <div class="bar b1" style="height:${s.planned/max*100}%" title="Planned ${s.planned}"></div>
    <div class="bar b2" style="height:${s.done/max*100}%" title="Completed ${s.done}"></div></div>${s.name}</div>`).join("");

  // Table
  list.sort((a,b) => (a[sortKey] > b[sortKey] ? 1 : -1) * sortDir);
  $("rows").innerHTML = list.map(m => `<tr>
    <td>${m.name}</td><td><span class="tag">${m.team}</span></td><td>${m.role}</td>
    <td>${m.done}/${m.planned}</td><td>${m.cycle}</td><td>${m.bugs}</td>
    <td><div class="prog"><i style="width:${m.rate}%"></i></div><small>${m.rate}%</small></td></tr>`).join("");
}
render();
