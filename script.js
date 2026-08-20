/**
 * Non-Preemptive Priority CPU Scheduling Algorithm Simulator
 * Vanilla JavaScript implementation for educational OS laboratory & learning.
 * Convention: Smaller Priority Number = Higher Priority (1 > 2 > 3).
 */

// Color palette for distinct process representation
const PROCESS_COLORS = [
  '#2563eb', // Blue
  '#16a34a', // Green
  '#d97706', // Amber / Orange
  '#9333ea', // Purple
  '#0284c7', // Sky
  '#dc2626', // Red
  '#0d9488', // Teal
  '#4f46e5', // Indigo
  '#c026d3', // Fuchsia
  '#ca8a04', // Yellow
  '#059669', // Emerald
  '#e11d48'  // Rose
];

// Preset example datasets
const PRESETS = {
  default: [
    { id: 'P1', at: 0, bt: 8, priority: 2 },
    { id: 'P2', at: 1, bt: 4, priority: 1 },
    { id: 'P3', at: 2, bt: 2, priority: 3 },
    { id: 'P4', at: 3, bt: 1, priority: 2 },
    { id: 'P5', at: 4, bt: 3, priority: 1 }
  ],
  idleExample: [
    { id: 'P1', at: 1, bt: 4, priority: 3 },
    { id: 'P2', at: 2, bt: 3, priority: 1 },
    { id: 'P3', at: 8, bt: 5, priority: 2 },
    { id: 'P4', at: 9, bt: 2, priority: 1 }
  ],
  tieBreakerExample: [
    { id: 'P1', at: 0, bt: 5, priority: 2 },
    { id: 'P2', at: 1, bt: 3, priority: 1 },
    { id: 'P3', at: 1, bt: 4, priority: 1 },
    { id: 'P4', at: 2, bt: 2, priority: 2 }
  ]
};

// Global state tracking process row count
let processCount = 0;

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  loadPreset('default');
  setupEventListeners();
  // Auto-calculate default preset for instant preview
  calculateSchedule();
});

/**
 * Mobile Navigation Toggle
 */
function initMobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });

    // Close menu when clicking on a link
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
      });
    });
  }
}

/**
 * Set up event listeners for simulator buttons
 */
function setupEventListeners() {
  document.getElementById('btnAddProcess').addEventListener('click', () => addProcessRow());
  document.getElementById('btnRemoveProcess').addEventListener('click', () => removeLastProcessRow());
  document.getElementById('btnCalculate').addEventListener('click', () => calculateSchedule());
  document.getElementById('btnReset').addEventListener('click', () => resetSimulator());
  document.getElementById('btnLoadExample').addEventListener('click', () => loadPreset('default'));
  
  const presetSelect = document.getElementById('presetSelect');
  if (presetSelect) {
    presetSelect.addEventListener('change', (e) => {
      if (e.target.value && PRESETS[e.target.value]) {
        loadPreset(e.target.value);
        calculateSchedule();
      }
    });
  }
}

/**
 * Add a new row to the Process Input Table
 */
function addProcessRow(data = null) {
  processCount++;
  const tbody = document.getElementById('processTableBody');
  const tr = document.createElement('tr');
  tr.id = `procRow_${processCount}`;
  
  const pid = data ? data.id : `P${processCount}`;
  const at = data !== null ? data.at : 0;
  const bt = data !== null ? data.bt : 4;
  const pr = data !== null ? data.priority : 1;

  tr.innerHTML = `
    <td>
      <span class="badge badge-process">${pid}</span>
      <input type="hidden" class="proc-id" value="${pid}">
    </td>
    <td>
      <input type="number" class="table-input proc-at" min="0" step="1" value="${at}" placeholder="0" aria-label="Arrival Time for ${pid}">
    </td>
    <td>
      <input type="number" class="table-input proc-bt" min="1" step="1" value="${bt}" placeholder="1" aria-label="Burst Time for ${pid}">
    </td>
    <td>
      <input type="number" class="table-input proc-pr" min="0" step="1" value="${pr}" placeholder="1" aria-label="Priority for ${pid}">
    </td>
    <td class="text-center">
      <button type="button" class="btn-icon-only" title="Delete ${pid}" onclick="deleteProcessRow('procRow_${processCount}')" aria-label="Delete ${pid}">
        ✕
      </button>
    </td>
  `;

  tbody.appendChild(tr);
  hideAlert();
}

/**
 * Delete a specific process row by ID
 */
function deleteProcessRow(rowId) {
  const tbody = document.getElementById('processTableBody');
  const row = document.getElementById(rowId);
  if (row) {
    if (tbody.children.length <= 1) {
      showAlert('At least one process is required in the schedule.', 'danger');
      return;
    }
    row.remove();
    hideAlert();
  }
}

/**
 * Remove the last process row
 */
function removeLastProcessRow() {
  const tbody = document.getElementById('processTableBody');
  if (tbody.children.length > 1) {
    tbody.removeChild(tbody.lastElementChild);
    hideAlert();
  } else {
    showAlert('At least one process is required in the schedule.', 'danger');
  }
}

/**
 * Reset the simulator
 */
function resetSimulator() {
  const tbody = document.getElementById('processTableBody');
  tbody.innerHTML = '';
  processCount = 0;
  
  // Add 1 blank process row
  addProcessRow({ id: 'P1', at: 0, bt: 1, priority: 1 });
  
  // Clear results & Gantt chart
  document.getElementById('resultsSection').style.display = 'none';
  document.getElementById('ganttChartWrapper').innerHTML = '';
  document.getElementById('resultsTableBody').innerHTML = '';
  document.getElementById('decisionSteps').innerHTML = '';
  hideAlert();
}

/**
 * Load a predefined preset dataset
 */
function loadPreset(presetKey) {
  const preset = PRESETS[presetKey];
  if (!preset) return;

  const tbody = document.getElementById('processTableBody');
  tbody.innerHTML = '';
  processCount = 0;

  preset.forEach(p => {
    addProcessRow(p);
  });

  hideAlert();
}

/**
 * Display an alert message
 */
function showAlert(message, type = 'danger') {
  const alertBox = document.getElementById('simAlert');
  if (alertBox) {
    alertBox.className = `alert alert-${type}`;
    alertBox.innerHTML = `<span>⚠️</span> <div>${message}</div>`;
    alertBox.style.display = 'flex';
  }
}

/**
 * Hide alert message
 */
function hideAlert() {
  const alertBox = document.getElementById('simAlert');
  if (alertBox) {
    alertBox.style.display = 'none';
  }
}

/**
 * Main Scheduling Computation & Rendering
 */
function calculateSchedule() {
  hideAlert();
  const rows = document.querySelectorAll('#processTableBody tr');
  
  if (rows.length === 0) {
    showAlert('Please add at least one process to simulate.', 'danger');
    return;
  }

  const processes = [];
  let hasError = false;

  rows.forEach((row, index) => {
    const idInput = row.querySelector('.proc-id');
    const atInput = row.querySelector('.proc-at');
    const btInput = row.querySelector('.proc-bt');
    const prInput = row.querySelector('.proc-pr');

    const id = idInput ? idInput.value : `P${index + 1}`;
    const atVal = parseFloat(atInput.value);
    const btVal = parseFloat(btInput.value);
    const prVal = parseFloat(prInput.value);

    // Reset error styling
    atInput.classList.remove('error');
    btInput.classList.remove('error');
    prInput.classList.remove('error');

    if (isNaN(atVal) || atVal < 0) {
      atInput.classList.add('error');
      hasError = true;
    }
    if (isNaN(btVal) || btVal <= 0) {
      btInput.classList.add('error');
      hasError = true;
    }
    if (isNaN(prVal) || prVal < 0) {
      prInput.classList.add('error');
      hasError = true;
    }

    processes.push({
      id: id,
      at: atVal,
      bt: btVal,
      priority: prVal,
      originalIndex: index,
      color: PROCESS_COLORS[index % PROCESS_COLORS.length],
      completed: false
    });
  });

  if (hasError) {
    showAlert('Please correct invalid input values. Arrival Time ≥ 0, Burst Time > 0, Priority ≥ 0.', 'danger');
    return;
  }

  // Run Non-Preemptive Priority Scheduling Algorithm
  const simulationResult = runPriorityScheduling(processes);

  // Render Result Table & Summary
  renderResultsTable(simulationResult.processes, simulationResult.minPriority);
  renderSummaryMetrics(simulationResult);
  
  // Render Dynamic Gantt Chart
  renderGanttChart(simulationResult.timeline, simulationResult.totalTime);

  // Render Step-by-Step Decision Log
  renderDecisionLog(simulationResult.decisionLogs);

  // Show Results Section
  const resSec = document.getElementById('resultsSection');
  if (resSec) {
    resSec.style.display = 'block';
  }
}

/**
 * Non-Preemptive Priority Scheduling Algorithm Core Engine
 */
function runPriorityScheduling(inputProcesses) {
  // Create deep copy for simulation
  const processes = inputProcesses.map(p => ({ ...p }));
  const n = processes.length;
  let completedCount = 0;
  let currentTime = 0;
  
  const timeline = [];
  const decisionLogs = [];

  // Determine the highest priority overall (smallest priority value)
  let minPriority = Infinity;
  processes.forEach(p => {
    if (p.priority < minPriority) minPriority = p.priority;
  });

  while (completedCount < n) {
    // 1. Find all arrived uncompleted processes at currentTime
    const readyQueue = processes.filter(p => !p.completed && p.at <= currentTime);

    if (readyQueue.length === 0) {
      // CPU is idle: advance currentTime to the earliest arrival time of remaining processes
      const remaining = processes.filter(p => !p.completed);
      const nextArrival = Math.min(...remaining.map(p => p.at));
      
      const idleStart = currentTime;
      const idleEnd = nextArrival;
      timeline.push({
        type: 'idle',
        id: 'IDLE',
        start: idleStart,
        end: idleEnd,
        duration: idleEnd - idleStart
      });

      decisionLogs.push({
        time: currentTime,
        description: `No ready process available. CPU is <strong>IDLE</strong> from <em>t = ${idleStart}</em> to <em>t = ${idleEnd}</em> until next process arrival.`
      });

      currentTime = nextArrival;
      continue;
    }

    // 2. Select ready process with highest priority (smallest priority number)
    // Tie-breaker 1: Earlier Arrival Time (AT)
    // Tie-breaker 2: Process Index (FCFS / PID order)
    readyQueue.sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority - b.priority; // Smaller number = higher priority
      }
      if (a.at !== b.at) {
        return a.at - b.at; // Earlier arrival time
      }
      return a.originalIndex - b.originalIndex; // Original order
    });

    const selected = readyQueue[0];

    // Log decision point for students
    const candidateList = readyQueue.map(p => `${p.id} (PR: ${p.priority}, AT: ${p.at}, BT: ${p.bt})`).join(', ');
    let tieNote = '';
    if (readyQueue.length > 1 && readyQueue[1].priority === selected.priority) {
      tieNote = ` (Tie-breaker applied: ${selected.id} has earlier Arrival Time / PID order)`;
    }

    decisionLogs.push({
      time: currentTime,
      description: `Ready Queue: [${candidateList}]. Selected <strong>${selected.id}</strong> (Priority: ${selected.priority})${tieNote}. Executes non-preemptively until <em>t = ${currentTime + selected.bt}</em>.`
    });

    // 3. Execute process to completion (Non-preemptive)
    const startTime = currentTime;
    const completionTime = startTime + selected.bt;
    const turnaroundTime = completionTime - selected.at;
    const waitingTime = turnaroundTime - selected.bt;

    selected.ct = completionTime;
    selected.tat = turnaroundTime;
    selected.wt = waitingTime;
    selected.completed = true;

    timeline.push({
      type: 'process',
      id: selected.id,
      priority: selected.priority,
      start: startTime,
      end: completionTime,
      duration: selected.bt,
      color: selected.color
    });

    currentTime = completionTime;
    completedCount++;
  }

  // Calculate Averages & Metrics
  const totalTAT = processes.reduce((acc, p) => acc + p.tat, 0);
  const totalWT = processes.reduce((acc, p) => acc + p.wt, 0);
  const totalBT = processes.reduce((acc, p) => acc + p.bt, 0);
  const totalTime = currentTime;
  const cpuUtilization = totalTime > 0 ? (totalBT / totalTime) * 100 : 100;

  return {
    processes,
    timeline,
    decisionLogs,
    totalTime,
    avgTAT: (totalTAT / n).toFixed(2),
    avgWT: (totalWT / n).toFixed(2),
    cpuUtilization: cpuUtilization.toFixed(2),
    minPriority
  };
}

/**
 * Render Calculated Results in Table
 */
function renderResultsTable(processes, minPriority) {
  const tbody = document.getElementById('resultsTableBody');
  tbody.innerHTML = '';

  // Sort processes by original order for clean table display
  const sorted = [...processes].sort((a, b) => a.originalIndex - b.originalIndex);

  sorted.forEach(p => {
    const tr = document.createElement('tr');
    const isHighestPriority = p.priority === minPriority;
    
    tr.innerHTML = `
      <td>
        <span class="badge" style="background-color: ${p.color}18; color: ${p.color}; border: 1px solid ${p.color}40;">
          ${p.id}
        </span>
      </td>
      <td>${p.at}</td>
      <td>${p.bt}</td>
      <td>
        <span class="badge ${isHighestPriority ? 'badge-priority-high' : 'badge-priority-med'}">
          ${p.priority} ${isHighestPriority ? '★ Highest' : ''}
        </span>
      </td>
      <td class="font-bold text-primary">${p.ct}</td>
      <td>${p.tat}</td>
      <td class="font-bold text-success">${p.wt}</td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * Render Summary Metrics Cards
 */
function renderSummaryMetrics(results) {
  const elAvgWT = document.getElementById('metricAvgWT');
  const elAvgTAT = document.getElementById('metricAvgTAT');
  const elTotalTime = document.getElementById('metricTotalTime');
  const elCpuUtil = document.getElementById('metricCpuUtil');

  if (elAvgWT) elAvgWT.textContent = `${results.avgWT} ms / units`;
  if (elAvgTAT) elAvgTAT.textContent = `${results.avgTAT} ms / units`;
  if (elTotalTime) elTotalTime.textContent = `${results.totalTime} units`;
  if (elCpuUtil) elCpuUtil.textContent = `${results.cpuUtilization}%`;
}

/**
 * Render Dynamic Gantt Chart
 */
function renderGanttChart(timeline, totalTime) {
  const container = document.getElementById('ganttChartWrapper');
  container.innerHTML = '';

  if (!timeline || timeline.length === 0 || totalTime <= 0) return;

  // Outer Wrapper
  const chartEl = document.createElement('div');
  chartEl.className = 'gantt-chart';

  const timelineEl = document.createElement('div');
  timelineEl.className = 'gantt-timeline';

  // Render Blocks
  timeline.forEach(block => {
    const widthPercent = (block.duration / totalTime) * 100;
    const blockEl = document.createElement('div');
    blockEl.className = `gantt-block ${block.type === 'idle' ? 'idle' : ''}`;
    blockEl.style.width = `${widthPercent}%`;
    
    if (block.type === 'process') {
      blockEl.style.backgroundColor = block.color;
      blockEl.innerHTML = `
        <span class="gantt-pname">${block.id}</span>
        <span class="gantt-pdetail">PR: ${block.priority} (BT: ${block.duration})</span>
      `;
    } else {
      blockEl.innerHTML = `
        <span class="gantt-pname">IDLE</span>
        <span class="gantt-pdetail">(${block.duration})</span>
      `;
    }

    chartEl.appendChild(blockEl);
  });

  // Render Time Points on Timeline Bar
  const timePoints = [0];
  timeline.forEach(block => {
    timePoints.push(block.end);
  });

  // Unique time points
  const uniquePoints = [...new Set(timePoints)];
  uniquePoints.forEach(t => {
    const leftPercent = (t / totalTime) * 100;
    const pointEl = document.createElement('div');
    pointEl.className = 'gantt-time-point';
    pointEl.style.left = `${leftPercent}%`;
    pointEl.textContent = t;
    timelineEl.appendChild(pointEl);
  });

  container.appendChild(chartEl);
  container.appendChild(timelineEl);
}

/**
 * Render Step-by-Step Decision Logs
 */
function renderDecisionLog(logs) {
  const container = document.getElementById('decisionSteps');
  container.innerHTML = '';

  if (!logs || logs.length === 0) return;

  logs.forEach(log => {
    const stepEl = document.createElement('div');
    stepEl.className = 'decision-step';
    stepEl.innerHTML = `
      <span class="decision-time">Time ${log.time}</span>
      <div class="decision-text">${log.description}</div>
    `;
    container.appendChild(stepEl);
  });
}
