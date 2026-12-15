/**
 * workflow.js - Interactive Local RAG Pipeline Diagram
 * Handles play/pause, step-through, node click selection, and keyboard accessibility.
 */
export function init(root, signal) {
    const getById = id => root.querySelector('#' + id);
    'use strict';

    const STAGES = [
        {
            id: 'pdf-input',
            title: 'Stage 1: PDF Collection & Ingestion',
            badge: '500 Manuals',
            desc: 'Multi-threaded extraction of 20,000 PDF pages. PyMuPDF or pypdf extracts text while stripping repeated running headers, footers, and page numbers, storing document metadata (Product ID, Revision, Page) alongside raw text.'
        },
        {
            id: 'extract-clean',
            title: 'Stage 2: Text Normalization & Metadata Cleaning',
            badge: 'Header Stripping',
            desc: 'Detects repetitive boilerplate, parses markdown tables and procedural bullet points, and attaches document IDs (e.g., MAN-OPT-1000) to ensure exact page citations during generation.'
        },
        {
            id: 'chunking',
            title: 'Stage 3: Structure-Aware Chunking',
            badge: '250 Tokens / 50 Overlap',
            desc: 'Splits long documentation at section headers and procedure boundaries rather than arbitrary byte boundaries. Preserves context for diagnostic matrices and prevents truncation of part numbers.'
        },
        {
            id: 'embedding',
            title: 'Stage 4: Local Vector Embedding',
            badge: '384-Dim / BGE-Small',
            desc: 'Embeds chunks into dense vector representations using a lightweight, locally run model (e.g., bge-small-en-v1.5 or all-MiniLM-L6-v2) on CPU or local GPU in batches of 32.'
        },
        {
            id: 'indexing',
            title: 'Stage 5: Dual Storage (FAISS + BM25)',
            badge: 'Vectors + Tokens',
            desc: 'Stores 50,000 dense vectors in FAISS Flat/HNSW (~76.8 MB RAM) alongside an inverted token index using BM25Okapi (~52 MB RAM) and a SQLite chunk metadata store.'
        },
        {
            id: 'retrieval',
            title: 'Stage 6: Hybrid Search & Reciprocal Rank Fusion (RRF)',
            badge: 'RRF (k=60)',
            desc: 'Runs BM25 (for exact model numbers and error codes) and dense vector search (for conceptual paraphrases) in parallel. Fuses ranked candidate lists using RRF into a high-precision Top-5.'
        },
        {
            id: 'generation',
            title: 'Stage 7: Local LLM Generation with Citations',
            badge: 'Grounded Answer',
            desc: 'Feeds Top-5 chunks into a local LLM (e.g., Llama 3.1 8B via Ollama). The model produces step-by-step diagnostic procedures with bracketed page citations [MAN-OPT-1000, p. 3].'
        },
        {
            id: 'evaluation',
            title: 'Stage 8: Continuous Retrieval & Faithfulness Eval',
            badge: 'Hit@5 & Faithfulness',
            desc: 'Evaluates system against a curated set of 75+ ground-truth manual questions. Low context recall triggers automatic adjustments to chunk size, overlap, or dense/BM25 fusion weights.'
        }
    ];

    function initWorkflow() {
        const container = getById('rag-workflow-component');
        if (!container) return;

        const stageTitleEl = getById('stage-title');
        const stageBadgeEl = getById('stage-badge');
        const stageDescEl = getById('stage-desc');
        const liveRegion = getById('rag-live-region');
        const playBtn = getById('rag-play-btn');
        const prevBtn = getById('rag-prev-btn');
        const nextBtn = getById('rag-next-btn');
        const nodes = container.querySelectorAll('.pipeline-node');
        const packet = container.querySelector('.data-packet');

        let currentStageIdx = 0;
        let isPlaying = false;
        let timer = null;

        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function setStage(idx, announce = true) {
            currentStageIdx = (idx + STAGES.length) % STAGES.length;
            const stage = STAGES[currentStageIdx];

            // Update UI
            if (stageTitleEl) stageTitleEl.textContent = stage.title;
            if (stageBadgeEl) stageBadgeEl.textContent = stage.badge;
            if (stageDescEl) stageDescEl.textContent = stage.desc;

            // Highlight node in SVG
            nodes.forEach((n, i) => {
                const isActive = (i === currentStageIdx);
                n.classList.toggle('is-active', isActive);
                n.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            });

            // Announce to screen readers
            if (announce && liveRegion) {
                liveRegion.textContent = `${stage.title}. ${stage.desc}`;
            }

            // Move packet if motion enabled
            if (packet && !prefersReduced) {
                const activeNode = nodes[currentStageIdx];
                if (activeNode) {
                    const cx = activeNode.getAttribute('data-cx');
                    const cy = activeNode.getAttribute('data-cy');
                    if (cx && cy) {
                        packet.setAttribute('cx', cx);
                        packet.setAttribute('cy', cy);
                    }
                }
            }
        }

        function play() {
            isPlaying = true;
            container.classList.add('is-playing');
            if (playBtn) {
                playBtn.innerHTML = '<i class="fas fa-pause" aria-hidden="true"></i> Pause';
                playBtn.setAttribute('aria-pressed', 'false');
            }
            clearInterval(timer);
            timer = setInterval(() => {
                if (!document.hidden) {
                    setStage(currentStageIdx + 1, false);
                }
            }, 3200);
        }

        function pause() {
            isPlaying = false;
            container.classList.remove('is-playing');
            clearInterval(timer);
            timer = null;
            if (playBtn) {
                playBtn.innerHTML = '<i class="fas fa-play" aria-hidden="true"></i> Play';
                playBtn.setAttribute('aria-pressed', 'true');
            }
        }

        // Event listeners
        if (playBtn) {
            playBtn.addEventListener('click', () => {
                if (isPlaying) pause();
                else play();
            }, { signal });
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                pause();
                setStage(currentStageIdx - 1);
            }, { signal });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                pause();
                setStage(currentStageIdx + 1);
            }, { signal });
        }

        nodes.forEach((node, i) => {
            node.addEventListener('click', () => {
                pause();
                setStage(i);
            }, { signal });
            node.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    pause();
                    setStage(i);
                } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    pause();
                    setStage(i + 1);
                    if (nodes[(i + 1) % nodes.length]) nodes[(i + 1) % nodes.length].focus();
                } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    pause();
                    setStage(i - 1);
                    const prevIdx = (i - 1 + nodes.length) % nodes.length;
                    if (nodes[prevIdx]) nodes[prevIdx].focus();
                }
            }, { signal });
        });

        let observer;
        // Suspend playback when the diagram leaves the viewport.
        if ('IntersectionObserver' in window && !prefersReduced) {
            observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        if (isPlaying && !timer) play();
                    } else {
                        clearInterval(timer);
                        timer = null;
                    }
                });
            }, { threshold: 0.2 });
            observer.observe(container);
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                clearInterval(timer);
                timer = null;
            } else if (isPlaying) {
                play();
            }
        }, { signal });

        // Initial setup
        setStage(0, false);
        pause();
        if (prefersReduced && playBtn) playBtn.hidden = true;
        return () => {
            clearInterval(timer);
            observer?.disconnect();
        };
    }

    return initWorkflow();
}
