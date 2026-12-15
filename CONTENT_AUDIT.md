# Portfolio content audit

## Before the redesign

The homepage archive lacks most linked page bodies. This pass also reviewed the original first-party working tree at `E:/Portfolio Website`, its published page files, inline datasets, article bodies, source assets, Git asset history, and the older reference capture. The original working tree governs content conflicts. The reference capture supplies design patterns only. Original configuration and server files were classified by function. Local secrets were excluded from inspection and migration.

| Content | Original Source Path | Current Destination | Status | Required Action |
|---|---|---|---|---|
| Name, original hero copy, rotating professional roles, portrait, logo, proof points and contacts | index.html, script.js, images/ | / and shared layout | Partial | Keep introductions and reuse the original portrait cutout. Restore résumé, original role labels, and source contact links. |
| Page metadata, manifest, site navigation, 404 and copyright | index.html, manifest.json, 404.html, sitemap.xml | shared layout and route metadata | Partial | Restore supported page metadata, manifest, legacy paths, branding and copyright. Generate sitemap from production origin. |
| Harnessing the Power of Data to Innovate and Inspire | about.html | /about/ | Partial | Restore original visible copy, links and detail across the About page. |
| How I Can Help You | about.html | /about/ | Missing | Restore original visible copy, links and detail across the About page. |
| Core Competencies | about.html | /about/ | Missing | Restore original visible copy, links and detail across the About page. |
| My Journey | about.html | /about/ | Missing | Restore original visible copy, links and detail across the About page. |
| Interests & Creative Pursuits | about.html | /about/ | Missing | Restore original visible copy, links and detail across the About page. |
| 4+ | about.html | /about/ | Missing | Restore original visible copy, links and detail across the About page. |
| Let's Work Together | about.html | /about/ | Missing | Restore original visible copy, links and detail across the About page. |
| Legal & HR Policy Assistant | projects.html, script.js → legal-hr-assistant | /projects/legal-hr-assistant/ | Partial | Restore list summary, status, tags, case study and original actions. |
| Victor AI | projects.html, script.js → victor-ai | /projects/victor-ai/ | Missing | Restore list summary, status, tags, case study and original actions. |
| CLAT Oracle AI | projects.html, script.js → clat-oracle-ai | /projects/clat-oracle-ai/ | Partial | Restore list summary, status, tags, case study and original actions. |
| Arthlytics AI | projects.html, script.js → arthlytics-ai | /projects/arthlytics-ai/ | Missing | Restore list summary, status, tags, case study and original actions. |
| Kaushal AI | projects.html, script.js → kaushal-ai | /projects/kaushal-ai/ | Partial | Restore list summary, status, tags, case study and original actions. |
| Student Habit vs Score | projects.html, script.js → student-performance | /projects/student-performance/ | Missing | Restore list summary, status, tags, case study and original actions. |
| Personality Prediction | projects.html, script.js → personality-prediction | /projects/personality-prediction/ | Missing | Restore list summary, status, tags, case study and original actions. |
| Aurora AI | projects.html, script.js → aurora-ai | /projects/aurora-ai/ | Missing | Restore list summary, status, tags, case study and original actions. |
| CapBot | projects.html, script.js → capbot | /projects/capbot/ | Missing | Restore list summary, status, tags, case study and original actions. |
| Salary Analysis | projects.html, script.js → salary-analysis | /projects/salary-analysis/ | Missing | Restore list summary, status, tags, case study and original actions. |
| Spam Classification | projects.html, script.js → spam-classification | /projects/spam-classification/ | Missing | Restore list summary, status, tags, case study and original actions. |
| House Price Prediction | projects.html, script.js → house-price-prediction | /projects/house-price-prediction/ | Missing | Restore list summary, status, tags, case study and original actions. |
| Open vs Closed LLMs: How to Choose the Right One for Your Project | blog/open-vs-closed-llms-how-to-choose.html | /blog/open-vs-closed-llms-how-to-choose/ | Partial | Restore entire article, listing metadata, images, dates, author and related links. |
| Building a Local RAG System over 500 PDF Manuals: Trade-offs in Chunking, Embeddings, and Cost | blog/local-rag-500-pdf-manuals.html | /blog/local-rag-500-pdf-manuals/ | Partial | Restore entire article, listing metadata, images, dates, author and related links. |
| LLM Evals Explained: How to Measure RAG and Q&A Bots (What I Learned Building LLM-EvalHub) | blog/llm-evals-rag-qa-bots-guide.html | /blog/llm-evals-rag-qa-bots-guide/ | Missing | Restore entire article, listing metadata, images, dates, author and related links. |
| Why Your ML Model Has 95% Accuracy and Still Fails in Real Life | blog/ml-model-95-accuracy-still-fails.html | /blog/ml-model-95-accuracy-still-fails/ | Missing | Restore entire article, listing metadata, images, dates, author and related links. |
| Gemini 4 Argon Explained: Google's New Frontier AI Model in Simple Words | blog/gemini-4-argon-explained.html | /blog/gemini-4-argon-explained/ | Missing | Restore entire article, listing metadata, images, dates, author and related links. |
| Using AI to Draft Technical Docs Without Sounding Like AI | blog/using-ai-to-draft-technical-docs.html | /blog/using-ai-to-draft-technical-docs/ | Missing | Restore entire article, listing metadata, images, dates, author and related links. |
| How Small Businesses Can Automate WhatsApp Replies for Free | blog/whatsapp-automation-small-business.html | /blog/whatsapp-automation-small-business/ | Partial | Restore entire article, listing metadata, images, dates, author and related links. |
| 5 Data Cleaning Mistakes That Ruin Your ML Model | blog/data-cleaning-mistakes-ml.html | /blog/data-cleaning-mistakes-ml/ | Partial | Restore entire article, listing metadata, images, dates, author and related links. |
| How to Write Technical Blog Posts That Rank on Google | blog/technical-blog-posts-that-rank.html | /blog/technical-blog-posts-that-rank/ | Partial | Restore entire article, listing metadata, images, dates, author and related links. |
| MCA in Data Science | qualifications.html | /qualifications/ | Partial | Restore dates, scores and complete descriptions or responsibilities. |
| BCA in Data Science | qualifications.html | /qualifications/ | Partial | Restore dates, scores and complete descriptions or responsibilities. |
| Higher Secondary Education | qualifications.html | /qualifications/ | Partial | Restore dates, scores and complete descriptions or responsibilities. |
| Data Science Intern | qualifications.html | /qualifications/ | Partial | Restore dates, scores and complete descriptions or responsibilities. |
| IBM Data Science Professional | qualifications.html | /qualifications/#certifications | Missing | Restore title, issuer, date and credential URL. |
| Google Data Analytics Professional | qualifications.html | /qualifications/#certifications | Missing | Restore title, issuer, date and credential URL. |
| SQL (Basic) | qualifications.html | /qualifications/#certifications | Missing | Restore title, issuer, date and credential URL. |
| Python & SQL Bootcamp | qualifications.html | /qualifications/#certifications | Missing | Restore title, issuer, date and credential URL. |
| Machine Learning Specialization | qualifications.html | /qualifications/#certifications | Missing | Restore title, issuer, date and credential URL. |
| IBM Machine Learning Professional | qualifications.html | /qualifications/#certifications | Missing | Restore title, issuer, date and credential URL. |
| Computer Vision with OpenCV | qualifications.html | /qualifications/#certifications | Missing | Restore title, issuer, date and credential URL. |
| Career Essentials in Generative AI | README.md | /qualifications/#certifications | Missing | Restore the eighth published credential from the original repository README. |
| Technical Expertise and Core Skills | qualifications.html, about.html, index.html | /qualifications/ and /about/ | Partial | Preserve all published groups, tool tags and original About competency labels. |
| Overall Batch Rank 1 | achievements.html | /achievements/ | Partial | Restore complete details and available certificate actions. |
| HackHound 3.0 | achievements.html | /achievements/ | Partial | Restore complete details and available certificate actions. |
| Hack-Code 2024 | achievements.html | /achievements/ | Missing | Restore complete details and available certificate actions. |
| AI For Impact APAC | achievements.html | /achievements/ | Missing | Restore complete details and available certificate actions. |
| CodeJam Hackathon 2025 | achievements.html | /achievements/ | Missing | Restore complete details and available certificate actions. |
| Quiz Mantra Event | achievements.html | /achievements/ | Missing | Restore complete details and available certificate actions. |
| Technical Writing, Data Science & AI Automation That Grow Your Business | services.html | /services/ | Partial | Restore visible service material and static interactions. Empty testimonial dataset is not a published testimonial. |
| Technical Writing | services.html | /services/ | Missing | Restore visible service material and static interactions. Empty testimonial dataset is not a published testimonial. |
| Transparent Pricing | services.html | /services/ | Missing | Restore visible service material and static interactions. Empty testimonial dataset is not a published testimonial. |
| Which Service Is Right for You? | services.html | /services/ | Missing | Restore visible service material and static interactions. Empty testimonial dataset is not a published testimonial. |
| How I Work | services.html | /services/ | Missing | Restore visible service material and static interactions. Empty testimonial dataset is not a published testimonial. |
| Why Work With Me? | services.html | /services/ | Missing | Restore visible service material and static interactions. Empty testimonial dataset is not a published testimonial. |
| Client Feedback & Reviews | services.html | /services/ | Missing | Restore visible service material and static interactions. Empty testimonial dataset is not a published testimonial. |
| Frequently Asked Questions | services.html | /services/ | Missing | Restore visible service material and static interactions. Empty testimonial dataset is not a published testimonial. |
| Ready to start? Let's talk | services.html | /services/ | Missing | Restore visible service material and static interactions. Empty testimonial dataset is not a published testimonial. |
| Contact form, direct connectivity and response process | contact.html | /contact/ | Partial | Restore form fields and choices, show draft-only behavior, retain real links and original published expectations. |
| Download Resume | docs/Anubhav Yadav DS Resume Updated.pdf | /docs/Anubhav Yadav DS Resume Updated.pdf | Missing | Copy exact linked public PDF and restore download links. |
| AI assistant interface | index.html, chatbot.js, api/chat.js, chatbot-backend/ | Portfolio guide | Missing | Restore accessible local navigation and inquiry guide. Document Gemini endpoint separately. |
| Project screenshots | projects.html → images/projects/*.png | /projects/ | Missing | References exist but no matching files in original working tree or tracked history. Keep labeled artwork. |
| Achievement certificate images | achievements.html → images/achievements/*.png | /achievements/ | Missing | References exist but exact paths are absent. Preserve original certificate URLs and use corroborated public source files only. |
| Legacy implementation and captured diagnostics | docs/redesign/, scratch/, tools/, CSS/JS, Vercel and analytics configuration | Development history | Present | Audit for behavior and evidence. Keep diagnostics, tracking, verification tokens, and backend-only files out of the frontend. |
