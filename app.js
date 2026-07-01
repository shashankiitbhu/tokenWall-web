document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. Tab Switching: Hero Showcase Component
  // ==========================================
  const tabs = document.querySelectorAll('.showcase-tab');
  const panes = document.querySelectorAll('.showcase-pane');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Deactivate all
      tabs.forEach(t => t.classList.remove('active'));
      panes.forEach(p => p.classList.remove('active'));

      // Activate clicked
      tab.classList.add('active');
      const targetId = `pane-${tab.getAttribute('data-tab')}`;
      const targetPane = document.getElementById(targetId);
      if (targetPane) {
        targetPane.classList.add('active');
      }
    });
  });

  // ==========================================
  // 2. Tab Switching: Quickstart Code Panels
  // ==========================================
  const qsTabs = document.querySelectorAll('.qs-tab');
  const qsPanes = document.querySelectorAll('.qs-content .qs-pane');

  qsTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      qsTabs.forEach(t => t.classList.remove('active'));
      qsPanes.forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      const targetId = `qs-${tab.getAttribute('data-qs')}`;
      const targetPane = document.getElementById(targetId);
      if (targetPane) {
        targetPane.classList.add('active');
      }
    });
  });

  // ==========================================
  // 3. Clipboard Copy Actions
  // ==========================================
  const copyButtons = [
    { button: document.getElementById('btn-hero-copy'), text: 'npm install -g tokenwall' },
    ...Array.from(document.querySelectorAll('.btn-copy-qs')).map(btn => ({
      button: btn,
      text: btn.getAttribute('data-clipboard')
    }))
  ];

  copyButtons.forEach(item => {
    if (!item.button) return;
    item.button.addEventListener('click', () => {
      navigator.clipboard.writeText(item.text).then(() => {
        // Simple visual feedback
        const originalContent = item.button.innerHTML;
        item.button.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
        `;
        setTimeout(() => {
          item.button.innerHTML = originalContent;
        }, 1500);
      }).catch(err => {
        console.error('Failed to copy text: ', err);
      });
    });
  });

  // ==========================================
  // 4. Scroll Reveal (Intersection Observer)
  // ==========================================
  const reveals = document.querySelectorAll('.reveal-fallback');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    reveals.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback: show everything immediately
    reveals.forEach(el => el.classList.add('revealed'));
  }

  // ==========================================
  // 5. Interactive Spend Simulator Playground
  // ==========================================
  const limitInput = document.getElementById('limit-input');
  const limitVal = document.getElementById('limit-val');
  const scenarioSelectors = document.querySelectorAll('#scenario-selectors .btn-radio');
  const actionSelectors = document.querySelectorAll('#action-selectors .btn-radio');
  const actionContainer = document.getElementById('action-selectors');
  const actionPlaceholder = document.getElementById('action-placeholder');
  const btnSimulate = document.getElementById('btn-run-simulation');
  const consoleBody = document.getElementById('simulator-console');

  let activeLimit = 0.10;
  let activeScenario = 'simple';
  let activeAction = 'approve';
  let isAwaitingDecision = false;

  // Sync range input with text value
  limitInput.addEventListener('input', (e) => {
    activeLimit = parseFloat(e.target.value);
    limitVal.textContent = `$${activeLimit.toFixed(2)}`;
  });

  // Scenario selection
  scenarioSelectors.forEach(btn => {
    btn.addEventListener('click', () => {
      scenarioSelectors.forEach(s => s.classList.remove('active'));
      btn.classList.add('active');
      activeScenario = btn.getAttribute('data-scenario');
      
      // Reset simulator actions container
      actionContainer.style.display = 'none';
      actionPlaceholder.style.display = 'block';
      isAwaitingDecision = false;
    });
  });

  // Action resolution selection
  actionSelectors.forEach(btn => {
    btn.addEventListener('click', () => {
      actionSelectors.forEach(a => a.classList.remove('active'));
      btn.classList.add('active');
      activeAction = btn.getAttribute('data-action');
      
      // If awaiting decision, trigger the resolution directly
      if (isAwaitingDecision) {
        resolveInterceptedRequest();
      }
    });
  });

  // Simulator Console Helper Functions
  function addConsoleLine(text, type = '') {
    const line = document.createElement('div');
    line.className = `terminal-line ${type}`;
    line.innerHTML = text;
    consoleBody.appendChild(line);
    // Scroll to bottom
    consoleBody.scrollTop = consoleBody.scrollHeight;
  }

  function clearConsole() {
    consoleBody.innerHTML = '';
  }

  // Run Simulation Event Handler
  btnSimulate.addEventListener('click', () => {
    if (isAwaitingDecision) {
      addConsoleLine('⚠️ Awaiting choice: Click "Approve", "Optimize Context" or "Switch Model" to resolve the halt.', 'line-warning');
      return;
    }
    
    clearConsole();
    btnSimulate.disabled = true;

    if (activeScenario === 'simple') {
      runSimpleScenario();
    } else if (activeScenario === 'bloat') {
      runBloatScenario();
    } else if (activeScenario === 'recursive') {
      runRecursiveScenario();
    }
  });

  // --- Scenario 1: Simple Bugfix ---
  function runSimpleScenario() {
    addConsoleLine('npx tokenwall exec -- npx @anthropic-ai/claude-code', 'line-input');
    
    setTimeout(() => {
      addConsoleLine('🤖 Claude Code initialized inside project workspace...');
      addConsoleLine('💬 Prompt: Fix spelling errors in layout template');
    }, 500);

    setTimeout(() => {
      addConsoleLine('🔍 Intercepted downstream API request [rqx_1a]...');
      addConsoleLine('📋 Estimating cost: 2,400 tokens (claude-3-5-sonnet)');
      
      const cost = 0.036; // 2400 tokens
      addConsoleLine(`💰 Estimated cost: $${cost.toFixed(4)} (Limit: $${activeLimit.toFixed(4)})`);
      
      if (cost <= activeLimit) {
        addConsoleLine('✅ Request meets budget. Saved transactional reservation.', 'line-success');
        addConsoleLine('🚀 Forwarding request upstream...');
        setTimeout(() => {
          addConsoleLine('📡 Stream chunk completed. Token usage matches reservation.');
          addConsoleLine('📊 Committed spend. Session spend: $0.0360', 'line-success');
          btnSimulate.disabled = false;
        }, 1000);
      } else {
        // Exceeds limit (e.g. limit is $0.05 but cost is $0.036... Wait, slider min is $0.05, so simple bugfix is always below.
        // If they set the limit to $0.05 and cost is higher:
        addConsoleLine('🛑 COST EXCEEDS LIMIT! Request blocked automatically (Headless mode policy).', 'line-error');
        addConsoleLine(`
          <div class="blocked-banner">
            <div class="blocked-banner-title">❌ REQUEST BLOCKED BY BUDGET ENGINE</div>
            Reason: Cost ($${cost.toFixed(4)}) exceeds requested threshold limit ($${activeLimit.toFixed(4)})
          </div>
        `);
        btnSimulate.disabled = false;
      }
    }, 1200);
  }

  // --- Scenario 2: Lockfile Attached ---
  function runBloatScenario() {
    addConsoleLine('npx tokenwall exec -- npx @anthropic-ai/claude-code', 'line-input');
    
    setTimeout(() => {
      addConsoleLine('🤖 Claude Code analyzing dependencies...');
      addConsoleLine('💬 Prompt: Add router dependency and import all package views');
    }, 500);

    setTimeout(() => {
      addConsoleLine('🔍 Intercepted downstream API request [rqx_2b]...');
      addConsoleLine('⚠️ Warning: Oversized prompt detected (16,200 tokens)', 'line-warning');
      addConsoleLine('⚠️ Standard lockfile "package-lock.json" detected in context!', 'line-warning');
      
      const cost = 0.2430; // 16,200 tokens at $15/M
      addConsoleLine(`💰 Estimated cost: $${cost.toFixed(4)} (Limit: $${activeLimit.toFixed(4)})`);
      
      if (cost <= activeLimit) {
        addConsoleLine('⚠️ Prompt contains waste but matches budget. Saved reservation.', 'line-warning');
        addConsoleLine('🚀 Forwarding request upstream...');
        setTimeout(() => {
          addConsoleLine('📡 Stream chunk completed.');
          addConsoleLine(`📊 Committed spend. Session spend: $${cost.toFixed(4)}`, 'line-success');
          btnSimulate.disabled = false;
        }, 1000);
      } else {
        addConsoleLine('🛑 COST EXCEEDS LIMIT! Awaiting decision on Control Plane...', 'line-error');
        addConsoleLine('🔗 Websocket event emitted to local approval client.');
        
        // Show interactive selectors on the control panel
        isAwaitingDecision = true;
        actionPlaceholder.style.display = 'none';
        actionContainer.style.display = 'grid';
        btnSimulate.innerText = 'Awaiting User Resolution...';
      }
    }, 1200);
  }

  function resolveInterceptedRequest() {
    isAwaitingDecision = false;
    btnSimulate.disabled = false;
    btnSimulate.innerText = 'Execute Agent Request';
    actionContainer.style.display = 'none';
    actionPlaceholder.style.display = 'block';

    if (activeAction === 'approve') {
      addConsoleLine('👉 User resolved: APPROVED', 'line-input');
      addConsoleLine('✅ Override reservation stored in SQLite DB.');
      addConsoleLine('🚀 Forwarding original bloated request upstream...');
      setTimeout(() => {
        addConsoleLine('📡 Stream completed.');
        addConsoleLine('📊 Committed spend: $0.2430 (Spent: $0.2430, Saved: $0.0000)', 'line-success');
      }, 800);
    } else if (activeAction === 'optimize') {
      addConsoleLine('👉 User resolved: OPTIMIZE CONTEXT', 'line-input');
      addConsoleLine('✂️ Truncating lockfile "package-lock.json" and generating brief package summaries...');
      addConsoleLine('📉 Context size reduced from 16,200 tokens to 2,200 tokens (86% savings).');
      
      const optimizedCost = 0.0330;
      addConsoleLine(`💰 New Estimated cost: $${optimizedCost.toFixed(4)} (Limit: $${activeLimit.toFixed(4)})`);
      addConsoleLine('✅ Request meets budget. Saved reservation.', 'line-success');
      addConsoleLine('🚀 Forwarding optimized payload upstream...');
      
      setTimeout(() => {
        addConsoleLine('📡 Stream completed.');
        addConsoleLine(`📊 Committed spend: $0.0330 (Spent: $0.0330, Prevented waste savings: $0.2100)`, 'line-success');
      }, 800);
    } else if (activeAction === 'switch') {
      addConsoleLine('👉 User resolved: SWITCH MODEL', 'line-input');
      addConsoleLine('🔄 Downgrading request model destination from claude-3-5-sonnet to claude-3-5-haiku...');
      
      const switchedCost = 0.0486; // 16,200 tokens at $3/M
      addConsoleLine(`💰 New Estimated cost: $${switchedCost.toFixed(4)} (Limit: $${activeLimit.toFixed(4)})`);
      addConsoleLine('✅ Request meets budget. Saved reservation.', 'line-success');
      addConsoleLine('🚀 Forwarding request to Claude Haiku upstream...');
      
      setTimeout(() => {
        addConsoleLine('📡 Stream completed.');
        addConsoleLine(`📊 Committed spend: $0.0486 (Spent: $0.0486, Switched savings: $0.1944)`, 'line-success');
      }, 800);
    }
  }

  // --- Scenario 3: Runaway Loop ---
  function runRecursiveScenario() {
    addConsoleLine('npx tokenwall exec -- npx @anthropic-ai/claude-code', 'line-input');
    
    setTimeout(() => {
      addConsoleLine('🤖 Claude Code entering terminal loop to fix compiler syntax...');
    }, 400);

    setTimeout(() => {
      addConsoleLine('🔄 Loop #1: Request [rqx_9a] sent. Cost: $0.0240');
    }, 800);

    setTimeout(() => {
      addConsoleLine('🔄 Loop #2: Request [rqx_9b] sent. Cost: $0.0240 (Duplicate token footprint hash!)', 'line-warning');
    }, 1400);

    setTimeout(() => {
      addConsoleLine('🔄 Loop #3: Request [rqx_9c] sent. Cost: $0.0240 (Duplicate token footprint hash!)', 'line-warning');
    }, 2000);

    setTimeout(() => {
      addConsoleLine('🛑 Runaway Loop Detector flagged 4 consecutive identical requests!');
      addConsoleLine('🛑 Activating firewall hard block to prevent credit drain.', 'line-error');
      addConsoleLine(`
        <div class="blocked-banner">
          <div class="blocked-banner-title">❌ REQUEST BLOCKED BY TOKENWALL BUDGET ENFORCEMENT</div>
          Reason: Duplicate prompt footprint detected. Multiple sequential requests have the exact same token footprint.
        </div>
      `);
      addConsoleLine('🛑 Emergency proxy stop triggered. downstream process connection closed.', 'line-error');
      addConsoleLine('💡 Tip: Fix recursive compiler errors manually in code editor.');
      btnSimulate.disabled = false;
    }, 2800);
  }

  // ==========================================
  // 6. Optimization Benchmarks Chart & Table
  // ==========================================
  const benchmarkData = {
    "summary": {
      "model": "claude-3-5-sonnet",
      "inputPricePerM": 3.0,
      "aggregate": {
        "beforeTokens": 11849,
        "afterTokens": 3131,
        "tokensSaved": 8718,
        "savingsPercent": 73.6,
        "costBefore": 0.0355,
        "costAfter": 0.0094,
        "costSaved": 0.0261,
        "avgLatencyMs": 2.65
      },
      "projections": {
        "dailyRuns": 200,
        "dailyTokensSaved": 1743600,
        "dailyCostBefore": 7.11,
        "dailyCostAfter": 1.88,
        "dailyCostSaved": 5.23,
        "monthlyCostBefore": 355.47,
        "monthlyCostAfter": 93.93,
        "monthlyCostSaved": 261.54
      }
    },
    "benchmarks": [
      {
        "id": "conversational_fillers",
        "name": "Boilerplate Stripping",
        "beforeTokens": 55,
        "afterTokens": 42,
        "savingsPercent": 23.6,
        "latencyMs": 2.82
      },
      {
        "id": "system_prompt_compression",
        "name": "System Prompt Compression",
        "beforeTokens": 470,
        "afterTokens": 434,
        "savingsPercent": 7.7,
        "latencyMs": 3.09
      },
      {
        "id": "tool_routing",
        "name": "Dynamic Tool Routing",
        "beforeTokens": 981,
        "afterTokens": 259,
        "savingsPercent": 73.6,
        "latencyMs": 0.21
      },
      {
        "id": "tool_schema_optimization",
        "name": "Tool Schema Minimization",
        "beforeTokens": 981,
        "afterTokens": 975,
        "savingsPercent": 0.6,
        "latencyMs": 0.4
      },
      {
        "id": "tool_payload_crushing",
        "name": "Tool Response Payload Crushing",
        "beforeTokens": 9362,
        "afterTokens": 1421,
        "savingsPercent": 84.8,
        "latencyMs": 2.2
      }
    ]
  };

  // Render Table
  const benchTbody = document.getElementById('bench-table-body');
  if (benchTbody) {
    benchmarkData.benchmarks.forEach(item => {
      const tr = document.createElement('tr');
      const dollarsSavedPerK = (item.beforeTokens - item.afterTokens) * 1000 * 3e-6;
      
      tr.innerHTML = `
        <td><span class="bench-badge">${item.name}</span></td>
        <td style="font-weight: 500; font-family: var(--font-mono);">${item.beforeTokens.toLocaleString()}</td>
        <td style="font-weight: 500; color: var(--text-primary); font-family: var(--font-mono);">${item.afterTokens.toLocaleString()}</td>
        <td style="font-weight: 600; color: var(--accent-color); font-family: var(--font-mono);">-${item.savingsPercent}%</td>
        <td style="font-family: var(--font-mono);">${item.latencyMs.toFixed(2)}ms</td>
        <td style="font-weight: 600; color: var(--text-primary); font-family: var(--font-mono);">$${dollarsSavedPerK.toFixed(4)}</td>
      `;
      benchTbody.appendChild(tr);
    });
  }

  // Render Dashboard Chart
  const detailsChartCtx = document.getElementById('detailsChart');
  if (detailsChartCtx) {
    const labels = benchmarkData.benchmarks.map(b => b.name);
    const beforeData = benchmarkData.benchmarks.map(b => b.beforeTokens);
    const afterData = benchmarkData.benchmarks.map(b => b.afterTokens);

    new Chart(detailsChartCtx.getContext('2d'), {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Before (Tokens)',
            data: beforeData,
            backgroundColor: '#0b1c30',
            borderColor: '#0b1c30',
            borderWidth: 1,
            borderRadius: 4
          },
          {
            label: 'After (Tokens)',
            data: afterData,
            backgroundColor: '#4b41e1',
            borderColor: '#4b41e1',
            borderWidth: 1,
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(234, 236, 241, 0.6)' },
            ticks: { color: '#7e7576', font: { family: 'Inter' } }
          },
          x: {
            grid: { display: false },
            ticks: { color: '#7e7576', font: { family: 'Inter' } }
          }
        },
        plugins: {
          legend: {
            labels: { color: '#0b1c30', font: { family: 'Inter', weight: '500' } }
          }
        }
      }
    });
  }

});
