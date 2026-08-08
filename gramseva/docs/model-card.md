# GramSeva classification model card

GramSeva uses a provider-backed civic-issue classifier with a deterministic multilingual fallback. Inputs are the resident-approved text transcript, selected language, and optional photo-analysis suggestion. Outputs are suggested category, responsible department, urgency, confidence, rationale, duplicate confidence, and an optional clarification question.

The classifier supports English, Hindi, Telugu, Marathi, Tamil, Kannada, and code-mixed text. It never rejects a complaint, denies eligibility, decides enforcement, or performs final routing. Low-confidence results enter **Needs Human Review**; urgent danger terms are highlighted immediately. Staff may override suggestions only with a recorded reason.

Photo analysis is advisory: it can flag mismatch or hazard but cannot block reporting. Provider APIs are disabled by default. Exact location, media, contact details, and raw descriptions never enter public analytics or provider logs beyond the minimum request needed for configured processing.
