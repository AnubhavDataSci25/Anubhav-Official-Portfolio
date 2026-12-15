export function init(root, signal) {
const getById = id => root.querySelector('#' + id);
/**
 * Scoped interactive widgets for Open vs Closed LLMs Blog Post
 * 1. Decision Helper Wizard (6-step transparent weighted scoring)
 * 2. Break-Even Cost Calculator (live arithmetic + dynamic SVG cost curve)
 */



// ==================== 1. DECISION HELPER WIZARD ====================

const WIZARD_QUESTIONS = [
    {
        id: "data_sensitivity",
        title: "1. What is your data privacy & regulatory requirement?",
        description: "Consider whether user queries contain personal identifiable information (PII), proprietary source code, or regulated health records.",
        options: [
            {
                value: "public_low",
                label: "Public or Low Sensitivity",
                desc: "Marketing queries, public FAQs, synthetic data, or general search queries.",
                scores: { closed_api: 4, hosted_open: 3, self_hosted: 1, hybrid: 2 }
            },
            {
                value: "internal_confidential",
                label: "Internal Confidential Data",
                desc: "Internal company knowledge bases or customer chats requiring zero model training retention.",
                scores: { closed_api: 2, hosted_open: 4, self_hosted: 3, hybrid: 4 }
            },
            {
                value: "air_gapped_regulated",
                label: "Air-Gapped / Highly Regulated",
                desc: "Classified data, HIPAA medical records, defense, or strict on-premise data residency.",
                scores: { closed_api: -10, hosted_open: -5, self_hosted: 10, hybrid: 5 }
            }
        ]
    },
    {
        id: "monthly_volume",
        title: "2. What is your expected monthly query volume?",
        description: "Token-based APIs bill per million tokens; self-hosting bills flat hardware fees regardless of traffic.",
        options: [
            {
                value: "under_100k",
                label: "Under 100,000 queries / month",
                desc: "Early prototype, MVP, internal team tool, or low-frequency batch operations.",
                scores: { closed_api: 5, hosted_open: 4, self_hosted: 0, hybrid: 1 }
            },
            {
                value: "100k_to_1m",
                label: "100,000 to 1,000,000 queries / month",
                desc: "Growing SaaS product, active customer support bot, or production workflows.",
                scores: { closed_api: 3, hosted_open: 4, self_hosted: 3, hybrid: 4 }
            },
            {
                value: "over_1m",
                label: "Over 1,000,000 queries / month",
                desc: "High-frequency consumer applications, massive web crawlers, or high-throughput ETL.",
                scores: { closed_api: 1, hosted_open: 3, self_hosted: 5, hybrid: 5 }
            }
        ]
    },
    {
        id: "offline_requirement",
        title: "3. Does the system need to operate offline or at the edge?",
        description: "Closed models require uninterrupted HTTPS connectivity to external provider clouds.",
        options: [
            {
                value: "cloud_connected",
                label: "Always Connected to the Internet",
                desc: "Standard cloud deployment on AWS, GCP, Vercel, or local server with reliable outbound web.",
                scores: { closed_api: 4, hosted_open: 4, self_hosted: 2, hybrid: 3 }
            },
            {
                value: "strict_offline_local",
                label: "Must Run Fully Offline or Local Edge",
                desc: "IoT devices, field laptops, factory floors, or air-gapped secure enclaves without internet.",
                scores: { closed_api: -10, hosted_open: -10, self_hosted: 10, hybrid: 4 }
            }
        ]
    },
    {
        id: "in_house_skill",
        title: "4. What is your in-house DevOps & GPU infrastructure skill?",
        description: "Self-hosting requires driver configuration, CUDA updates, vLLM/Ollama tuning, and autoscaling.",
        options: [
            {
                value: "beginner_no_ops",
                label: "Solo Developer / No Dedicated Ops",
                desc: "Want to call a clean REST endpoint with zero server patching, monitoring, or CUDA bugs.",
                scores: { closed_api: 5, hosted_open: 3, self_hosted: -4, hybrid: 1 }
            },
            {
                value: "moderate_devops",
                label: "Comfortable with Docker & Cloud VMs",
                desc: "Can configure containerized services (e.g. Ollama or vLLM in Docker) on cloud instances.",
                scores: { closed_api: 3, hosted_open: 4, self_hosted: 3, hybrid: 4 }
            },
            {
                value: "dedicated_mlops_team",
                label: "Dedicated MLOps / Platform Engineers",
                desc: "Experienced with Kubernetes, Triton/vLLM, GPU clusters, and model quantization.",
                scores: { closed_api: 2, hosted_open: 3, self_hosted: 5, hybrid: 5 }
            }
        ]
    },
    {
        id: "reasoning_need",
        title: "5. What level of reasoning capability do you need?",
        description: "Does your task require state-of-the-art multi-step synthesis or structured domain tasks?",
        options: [
            {
                value: "standard_tasks",
                label: "Standard Document Tasks & Classification",
                desc: "Summaries, intent extraction, basic RAG, sentiment, grammar correction, or translation.",
                scores: { closed_api: 3, hosted_open: 4, self_hosted: 4, hybrid: 3 }
            },
            {
                value: "deep_frontier_reasoning",
                label: "Frontier Multi-Step Logic & Creative Synthesis",
                desc: "Complex legal analysis, automated software architecture, or hard multi-hop mathematics.",
                scores: { closed_api: 5, hosted_open: 2, self_hosted: 1, hybrid: 4 }
            }
        ]
    },
    {
        id: "vendor_tolerance",
        title: "6. What is your tolerance for vendor dependency & terms?",
        description: "Closed models can deprecate checkpoints, change pricing rate cards, or alter terms of service.",
        options: [
            {
                value: "convenience_over_lockin",
                label: "High Tolerance: Convenience First",
                desc: "Happy to use proprietary APIs for fastest time-to-market; can switch endpoints if needed.",
                scores: { closed_api: 5, hosted_open: 3, self_hosted: 1, hybrid: 2 }
            },
            {
                value: "must_own_weights_and_code",
                label: "Zero Dependency: Must Own Weights",
                desc: "Need permanent reproducibility; cannot risk API deprecation, price hikes, or third-party shutdown.",
                scores: { closed_api: -5, hosted_open: 2, self_hosted: 6, hybrid: 4 }
            }
        ]
    }
];

function initDecisionHelper() {
    const container = getById('llm-decision-wizard');
    if (!container) return;

    let currentStep = 0;
    const userAnswers = {};

    function renderStep() {
        const total = WIZARD_QUESTIONS.length;
        const progressPct = ((currentStep) / total) * 100;

        let html = `
            <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="small fw-bold text-primary">QUESTION ${currentStep + 1} OF ${total}</span>
                <span class="small text-secondary">${Math.round(progressPct)}% Completed</span>
            </div>
            <div class="wizard-progress-track">
                <div class="wizard-progress-bar" style="width: ${progressPct}%;"></div>
            </div>
        `;

        if (currentStep < total) {
            const q = WIZARD_QUESTIONS[currentStep];
            const selectedVal = userAnswers[q.id];

            html += `
                <div class="wizard-question-pane active">
                    <h4 id="q-title-${currentStep}" tabindex="-1" class="fw-bold fs-5 mb-2">${q.title}</h4>
                    <p class="text-secondary small mb-3">${q.description}</p>
                    
                    <div class="wizard-options-grid" role="radiogroup" aria-labelledby="q-title-${currentStep}">
            `;

            q.options.forEach((opt) => {
                const isSelected = selectedVal === opt.value;
                html += `
                    <button type="button" 
                            class="wizard-option-btn ${isSelected ? 'selected' : ''}" 
                            data-qid="${q.id}" 
                            data-val="${opt.value}"
                            role="radio"
                            aria-checked="${isSelected}">
                        <div>
                            <div class="fw-bold">${opt.label}</div>
                            <div class="small text-secondary mt-1">${opt.desc}</div>
                        </div>
                    </button>
                `;
            });

            html += `
                    </div>
                    <div class="d-flex justify-content-between align-items-center mt-4 pt-3 border-top">
                        <button type="button" class="btn btn-sm btn-outline-secondary rounded-pill px-3" id="wizard-prev-btn" ${currentStep === 0 ? 'disabled' : ''}>
                            <i class="fas fa-arrow-left me-1"></i> Back
                        </button>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-4" id="wizard-next-btn" ${!selectedVal ? 'disabled' : ''}>
                            ${currentStep === total - 1 ? 'Calculate Recommendation <i class="fas fa-check ms-1"></i>' : 'Next Question <i class="fas fa-arrow-right ms-1"></i>'}
                        </button>
                    </div>
                </div>
            `;
        } else {
            // Render Final Recommendation
            const result = calculateVerdict(userAnswers);
            html += renderVerdictView(result);
        }

        container.innerHTML = html;
        bindEvents();
    }

    function bindEvents() {
        // Option selection
        container.querySelectorAll('.wizard-option-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const qid = btn.getAttribute('data-qid');
                const val = btn.getAttribute('data-val');
                userAnswers[qid] = val;
                renderStep();
                getById('wizard-next-btn')?.focus();
            });
        });

        // Prev button
        const prevBtn = getById('wizard-prev-btn');
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (currentStep > 0) {
                    currentStep--;
                    renderStep();
                    container.querySelector('h4, button')?.focus();
                }
            });
        }

        // Next button
        const nextBtn = getById('wizard-next-btn');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (currentStep < WIZARD_QUESTIONS.length) {
                    currentStep++;
                    renderStep();
                    container.querySelector('h4, button')?.focus();
                }
            });
        }

        // Reset button
        const resetBtn = getById('wizard-reset-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                for (let key in userAnswers) delete userAnswers[key];
                currentStep = 0;
                renderStep();
            });
        }
    }

    function calculateVerdict(answers) {
        const scores = { closed_api: 0, hosted_open: 0, self_hosted: 0, hybrid: 0 };
        const influencingFactors = [];

        WIZARD_QUESTIONS.forEach(q => {
            const chosenVal = answers[q.id];
            if (!chosenVal) return;
            const opt = q.options.find(o => o.value === chosenVal);
            if (opt) {
                for (let cat in scores) {
                    scores[cat] += opt.scores[cat] || 0;
                }
                if (Math.abs(opt.scores.self_hosted - opt.scores.closed_api) >= 4) {
                    influencingFactors.push({ question: q.title, choice: opt.label });
                }
            }
        });

        const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
        const [winner, topScore] = ranked[0];
        const [runnerUp, runnerScore] = ranked[1];

        let verdictKey = winner;
        let title = "";
        let explanation = "";

        if (topScore - runnerScore <= 2 && !["hybrid"].includes(winner)) {
            verdictKey = "hybrid";
            title = "Hybrid Architecture (Routing Pattern)";
            explanation = "Your answers indicate competing needs: high convenience or frontier reasoning on one hand, combined with cost sensitivity or privacy on the other. Using both—calling cloud APIs for complex tasks while routing private or high-volume queries to an open model—is your best path.";
        } else if (winner === "closed_api") {
            title = "Closed API (e.g. Gemini, OpenAI, Claude)";
            explanation = "Your requirements strongly favor speed-to-market, zero DevOps maintenance, and state-of-the-art reasoning quality. Your query volume is below the break-even threshold where running dedicated GPUs justifies the engineering overhead.";
        } else if (winner === "hosted_open") {
            title = "Hosted Open-Weight (e.g. Groq, Together AI, Fireworks)";
            explanation = "You get the open model ecosystem, swappable weights, and strong per-token cost efficiency without the headache of managing CUDA drivers, hardware failures, or GPU autoscaling yourself.";
        } else if (winner === "self_hosted") {
            title = "Self-Hosted Open-Weight (e.g. Ollama, vLLM on RunPod/On-Prem)";
            explanation = "Strict privacy constraints, air-gapped deployment, or massive query volume make self-hosting essential. You have the engineering willingness or mandate to own the weights and control the compute boundary.";
        } else {
            title = "Hybrid Architecture (Best of Both Worlds)";
            explanation = "A dual-model setup gives you maximum leverage: keep your sensitive or repetitive tasks local, and delegate difficult multi-step reasoning to a frontier hosted API.";
        }

        return {
            verdictKey,
            title,
            explanation,
            scores,
            ranked,
            factors: influencingFactors
        };
    }

    function renderVerdictView(res) {
        return `
            <div class="wizard-question-pane active" aria-live="polite">
                <div class="wizard-result-box ${res.verdictKey} mb-4">
                    <span class="badge bg-primary text-white rounded-pill px-3 py-1 mb-2">RECOMMENDED PATH</span>
                    <h3 class="fw-bold mb-2">${res.title}</h3>
                    <p class="mb-0 text-secondary">${res.explanation}</p>
                </div>

                <div class="card p-3 rounded-3 mb-4 bg-light border-0">
                    <h6 class="fw-bold mb-2 small text-uppercase tracking-wider text-secondary">Why this result? Top influencing factors:</h6>
                    <ul class="mb-0 small ps-3">
                        ${res.factors.map(f => `<li class="mb-1"><strong>${f.choice}</strong> in response to <em>${f.question}</em></li>`).join('')}
                    </ul>
                </div>

                <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 pt-2 border-top">
                    <span class="small text-secondary fst-italic">Note: A rule of thumb, not a verdict. Validate on your own data.</span>
                    <button type="button" class="btn btn-sm btn-outline-primary rounded-pill px-3" id="wizard-reset-btn">
                        <i class="fas fa-redo-alt me-1"></i> Retake Decision Helper
                    </button>
                </div>
            </div>
        `;
    }

    renderStep();
}

// ==================== 2. BREAK-EVEN COST CALCULATOR ====================

function initCostCalculator() {
    const reqInput = getById('calc-req-day');
    const promptInput = getById('calc-prompt-tok');
    const compInput = getById('calc-comp-tok');
    const apiInInput = getById('calc-api-in');
    const apiOutInput = getById('calc-api-out');
    const gpuInput = getById('calc-gpu');
    const opsInput = getById('calc-ops');

    const outApiCost = getById('calc-out-api-cost');
    const outSelfCost = getById('calc-out-self-cost');
    const outBreakevenDay = getById('calc-out-be-day');
    const outBreakevenMo = getById('calc-out-be-mo');
    const outVerdictText = getById('calc-out-verdict');
    const chartContainer = getById('calc-svg-chart');

    if (!reqInput || !chartContainer) return;

    function recalculate() {
        const reqDay = Math.max(0, parseFloat(reqInput.value) || 0);
        const promptTok = Math.max(0, parseFloat(promptInput.value) || 0);
        const compTok = Math.max(0, parseFloat(compInput.value) || 0);
        const apiIn = Math.max(0, parseFloat(apiInInput.value) || 0);
        const apiOut = Math.max(0, parseFloat(apiOutInput.value) || 0);
        const gpuCost = Math.max(0, parseFloat(gpuInput.value) || 0);
        const opsCost = Math.max(0, parseFloat(opsInput.value) || 0);

        const days = 30;
        const totalReqMo = reqDay * days;

        const costPerReqApi = ((promptTok / 1e6) * apiIn) + ((compTok / 1e6) * apiOut);
        const monthlyApiCost = totalReqMo * costPerReqApi;
        const monthlySelfCost = gpuCost + opsCost;

        let beReqDay = 0;
        let beReqMo = 0;
        if (costPerReqApi > 0) {
            beReqMo = monthlySelfCost / costPerReqApi;
            beReqDay = beReqMo / days;
        }

        // Update Text Outputs
        if (outApiCost) outApiCost.innerText = `$${monthlyApiCost.toFixed(2)}`;
        if (outSelfCost) outSelfCost.innerText = `$${monthlySelfCost.toFixed(2)}`;
        if (outBreakevenDay) outBreakevenDay.innerText = `${Math.round(beReqDay).toLocaleString()} / day`;
        if (outBreakevenMo) outBreakevenMo.innerText = `(${Math.round(beReqMo).toLocaleString()} / mo)`;

        if (outVerdictText) {
            if (monthlyApiCost < monthlySelfCost) {
                const diff = monthlySelfCost - monthlyApiCost;
                outVerdictText.innerHTML = `<span class="text-primary fw-bold">API is cheaper by $${diff.toFixed(2)}/mo</span> at your current volume. You need ${(beReqDay / (reqDay || 1)).toFixed(1)}x more daily volume before self-hosting breaks even.`;
            } else {
                const diff = monthlyApiCost - monthlySelfCost;
                outVerdictText.innerHTML = `<span class="text-success fw-bold">Self-hosting is cheaper by $${diff.toFixed(2)}/mo</span> at your current volume. Dedicated hardware pays for itself here.`;
            }
        }

        // Render Dynamic SVG Chart
        renderCostChart(chartContainer, costPerReqApi, monthlySelfCost, reqDay, beReqDay);
    }

    function renderCostChart(container, costPerReq, fixedCost, currentReqDay, beReqDay) {
        const width = 640;
        const height = 260;
        const padLeft = 65;
        const padRight = 35;
        const padTop = 25;
        const padBottom = 40;

        // Determine X-axis domain (requests per day)
        const maxX = Math.max(80000, Math.round(beReqDay * 1.6), Math.round(currentReqDay * 1.5));
        // Determine Y-axis domain (monthly cost)
        const maxY = Math.max(fixedCost * 2, (maxX * 30 * costPerReq) * 1.15, 600);

        const scaleX = (x) => padLeft + (x / maxX) * (width - padLeft - padRight);
        const scaleY = (y) => height - padBottom - (y / maxY) * (height - padTop - padBottom);

        // Fixed Self-Host line points
        const yFixed = scaleY(fixedCost);
        const xStart = scaleX(0);
        const xEnd = scaleX(maxX);

        // API Cost line points
        const yApiStart = scaleY(0);
        const yApiEnd = scaleY(maxX * 30 * costPerReq);

        // Break-even point coords
        const beX = scaleX(Math.min(maxX, beReqDay));
        const beY = scaleY(fixedCost);

        // Current point coords
        const curX = scaleX(Math.min(maxX, currentReqDay));
        const curY = scaleY(currentReqDay * 30 * costPerReq);

        const svg = `
            <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" style="overflow:visible;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
                <!-- Grid Lines -->
                <line x1="${padLeft}" y1="${scaleY(maxY * 0.5)}" x2="${width - padRight}" y2="${scaleY(maxY * 0.5)}" stroke="#888888" stroke-opacity="0.15" stroke-dasharray="4,4"/>
                <line x1="${padLeft}" y1="${scaleY(0)}" x2="${width - padRight}" y2="${scaleY(0)}" stroke="#888888" stroke-opacity="0.3"/>
                <line x1="${padLeft}" y1="${padTop}" x2="${padLeft}" y2="${height - padBottom}" stroke="#888888" stroke-opacity="0.3"/>

                <!-- Axis Labels -->
                <text x="${padLeft}" y="${height - 12}" fill="#888888" font-size="11">0</text>
                <text x="${scaleX(maxX * 0.5)}" y="${height - 12}" fill="#888888" font-size="11" text-anchor="middle">${Math.round(maxX * 0.5 / 1000)}k req/day</text>
                <text x="${width - padRight}" y="${height - 12}" fill="#888888" font-size="11" text-anchor="end">${Math.round(maxX / 1000)}k req/day</text>
                
                <text x="${padLeft - 10}" y="${scaleY(0) + 4}" fill="#888888" font-size="11" text-anchor="end">$0</text>
                <text x="${padLeft - 10}" y="${scaleY(maxY * 0.5) + 4}" fill="#888888" font-size="11" text-anchor="end">$${Math.round(maxY * 0.5)}</text>
                <text x="${padLeft - 10}" y="${scaleY(maxY) + 12}" fill="#888888" font-size="11" text-anchor="end">$${Math.round(maxY)}</text>

                <!-- Self-Hosting Flat Line (Green) -->
                <line x1="${xStart}" y1="${yFixed}" x2="${xEnd}" y2="${yFixed}" stroke="#22c55e" stroke-width="2.5"/>
                <text x="${xEnd - 5}" y="${yFixed - 8}" fill="#22c55e" font-size="11" font-weight="700" text-anchor="end">Fixed Self-Host ($${Math.round(fixedCost)}/mo)</text>

                <!-- API Variable Line (Blue) -->
                <line x1="${xStart}" y1="${yApiStart}" x2="${xEnd}" y2="${yApiEnd}" stroke="#0d6efd" stroke-width="2.5"/>
                <text x="${xEnd - 5}" y="${Math.min(yFixed - 25, yApiEnd - 8)}" fill="#0d6efd" font-size="11" font-weight="700" text-anchor="end">API Cost (Token Rate)</text>

                <!-- Break-Even Intersect Circle & Pin -->
                ${beReqDay <= maxX ? `
                    <line x1="${beX}" y1="${beY}" x2="${beX}" y2="${height - padBottom}" stroke="#a855f7" stroke-width="1.5" stroke-dasharray="3,3"/>
                    <circle cx="${beX}" cy="${beY}" r="6" fill="#a855f7" stroke="#ffffff" stroke-width="2"/>
                    <text x="${beX}" y="${beY - 12}" fill="#a855f7" font-size="11" font-weight="700" text-anchor="middle">Break-Even: ${Math.round(beReqDay).toLocaleString()} / day</text>
                ` : ''}

                <!-- Current Volume Marker -->
                <line x1="${curX}" y1="${curY}" x2="${curX}" y2="${height - padBottom}" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="2,2"/>
                <circle cx="${curX}" cy="${curY}" r="5" fill="#38bdf8"/>
                <text x="${curX + 6}" y="${curY + 4}" fill="#38bdf8" font-size="10" font-weight="600">Your Volume (${Math.round(currentReqDay).toLocaleString()})</text>
            </svg>
        `;

        container.innerHTML = svg;
    }

    [reqInput, promptInput, compInput, apiInInput, apiOutInput, gpuInput, opsInput].forEach(inp => {
        inp.addEventListener('input', recalculate, { signal });
    });

    recalculate();
}

initDecisionHelper();
initCostCalculator();
}
