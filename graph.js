"use strict";

const vertices = [..."ABCDEF"];
const edges = ["AB", "AC", "BC", "BD", "CD", "CE", "DE", "DF", "EF"];
const neighbors = Object.fromEntries(vertices.map(vertex => [vertex, []]));
for (const [a, b] of edges) {
  neighbors[a].push(b);
  neighbors[b].push(a);
}
for (const list of Object.values(neighbors)) list.sort();

function graphTrace(start, mode) {
  const seen = new Set();
  const pending = [];
  const order = [];
  const steps = [];
  function record(action, current = null) {
    steps.push({ action, current, pending: [...pending], order: [...order] });
  }
  function enqueue(vertex) {
    seen.add(vertex);
    pending.push(vertex);
    record(`加入 ${vertex}，並標記為已發現`, vertex);
  }
  function visit(vertex) {
    pending.push(vertex);
    seen.add(vertex);
    order.push(vertex);
    record(`進入 ${vertex}，加入呼叫堆疊`, vertex);
    for (const next of neighbors[vertex]) {
      if (!seen.has(next)) visit(next);
    }
    pending.pop();
    record(`離開 ${vertex}，從呼叫堆疊移除`, vertex);
  }

  record("準備開始");
  if (mode === "dfs") {
    visit(start);
  } else {
    enqueue(start);
    while (pending.length) {
      const vertex = mode === "bfs" ? pending.shift() : pending.pop();
      order.push(vertex);
      record(`取出並走訪 ${vertex}`, vertex);
      const candidates = mode === "bfs" ? neighbors[vertex] : [...neighbors[vertex]].reverse();
      for (const next of candidates) {
        if (!seen.has(next)) enqueue(next);
      }
    }
  }
  record("走訪完成");
  return { order, steps };
}

if (typeof module === "object") module.exports = { graphTrace };

if (typeof document !== "undefined") {
  const get = id => document.getElementById(`graph-${id}`);
  const start = get("start");
  const mode = get("mode");
  const play = get("play");
  const sequence = order => order.join(" → ");
  const positions = { A: [52, 140], B: [164, 50], C: [164, 230], D: [396, 50], E: [396, 230], F: [508, 140] };
  const campus = document.getElementById("campus-graph");
  const context = campus.getContext("2d");
  const labels = ["校門", "圖書館", "餐廳", "系館", "宿舍", "體育館"];
  let trace;
  let index;
  let timer = null;

  for (const [i, vertex] of vertices.entries()) {
    start.add(new Option(`${vertex} ${labels[i]}`, vertex));
    const row = get("results").insertRow();
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = vertex;
    row.append(heading);
    for (const algorithm of ["bfs", "dfs"]) {
      row.insertCell().textContent = sequence(graphTrace(vertex, algorithm).order);
    }
  }
  const recursive = sequence(graphTrace("A", "dfs").order);
  const pushMarked = sequence(graphTrace("A", "push").order);
  get("comparison").textContent = `同圖實驗。從 A 出發，遞迴版走出 ${recursive}。另一版反向推入鄰點，讓較小的字母優先出堆疊，並在推入時先標記。它走出 ${pushMarked}。A 一次把 C 和 B 標記，B 就會略過仍在等候的 C，接著走 D。遞迴版從 A 進到 B 時，C 仍未標記，所以會從 B 接著走 C。`;

  function drawGraph(step) {
    context.clearRect(0, 0, campus.width, campus.height);
    context.strokeStyle = "#8791b0";
    context.lineWidth = 2;
    for (const [a, b] of edges) {
      context.beginPath();
      context.moveTo(...positions[a]);
      context.lineTo(...positions[b]);
      context.stroke();
    }
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "bold 19px system-ui";
    for (const vertex of vertices) {
      const [x, y] = positions[vertex];
      const visited = step.order.indexOf(vertex);
      context.beginPath();
      context.arc(x, y, 27, 0, 2 * Math.PI);
      context.fillStyle = visited >= 0 ? "#b9eddd" : "#f0f0fd";
      context.fill();
      context.strokeStyle = "#424898";
      context.lineWidth = vertex === step.current ? 5 : 2;
      context.stroke();
      context.fillStyle = "#202741";
      context.fillText(visited >= 0 ? `${vertex}·${visited + 1}` : vertex, x, y);
    }
  }

  function renderStep() {
    const step = trace.steps[index];
    const direction = mode.value === "bfs" ? "佇列（前端 → 尾端）" : "堆疊（底部 → 頂端）";
    get("step").textContent = `第 ${index} / ${trace.steps.length - 1} 步 · ${step.action}`;
    get("frontier").textContent = `${direction}　${sequence(step.pending) || "空"}`;
    get("order").textContent = `已走訪　${sequence(step.order) || "尚未開始"}`;
    get("prev").disabled = index === 0;
    get("next").disabled = index === trace.steps.length - 1;
    drawGraph(step);
  }

  function pause() {
    clearInterval(timer);
    timer = null;
    play.textContent = "播放";
  }
  function move(delta) {
    index += delta;
    renderStep();
    if (get("next").disabled) pause();
  }
  function reset() {
    pause();
    trace = graphTrace(start.value, mode.value);
    index = 0;
    renderStep();
  }
  get("prev").onclick = () => { pause(); move(-1); };
  get("next").onclick = () => { pause(); move(1); };
  get("reset").onclick = reset;
  start.onchange = reset;
  mode.onchange = reset;
  play.onclick = () => {
    if (timer !== null) {
      pause();
      return;
    }
    if (get("next").disabled) reset();
    play.textContent = "暫停";
    timer = setInterval(() => move(1), 650);
  };
  reset();
}
