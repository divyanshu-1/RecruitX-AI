import { useState } from 'react'
import { CheckCircle2, FolderGit2, Lightbulb, XCircle } from 'lucide-react'

const SAMPLE_ANALYSES = [
  {
    id: 'backend',
    tab: 'Java Backend Engineer',
    jobTitle: 'Senior Java & Spring Boot Engineer',
    company: 'NovaCloud Systems',
    overallScore: 86,
    breakdown: [
      { label: 'Skills (60%)', score: 85 },
      { label: 'Experience (20%)', score: 90 },
      { label: 'Education (10%)', score: 95 },
      { label: 'Projects (10%)', score: 78 },
    ],
    matchingSkills: ['Java 21', 'Spring Boot', 'MySQL', 'Hibernate / JPA', 'Docker'],
    missingSkills: ['Kubernetes', 'Apache Kafka'],
    relevantProjects: [
      'Distributed Order Management API (Spring Boot, MySQL, Docker)',
      'Role-Based Recruitment Portal with JWT Authentication',
    ],
    suggestions: [
      'Add measurable performance outcomes (e.g., API latency or database query improvements) to your backend project bullets.',
      'Include container orchestration or event-streaming experience if applicable to close the remaining skill gap.',
    ],
  },
  {
    id: 'ai',
    tab: 'AI / Python Engineer',
    jobTitle: 'AI & RAG Systems Engineer',
    company: 'Apex Data Labs',
    overallScore: 79,
    breakdown: [
      { label: 'Skills (60%)', score: 75 },
      { label: 'Experience (20%)', score: 80 },
      { label: 'Education (10%)', score: 95 },
      { label: 'Projects (10%)', score: 88 },
    ],
    matchingSkills: ['Python', 'FastAPI', 'ChromaDB', 'Sentence Transformers'],
    missingSkills: ['LangGraph', 'Model Fine-Tuning'],
    relevantProjects: [
      'PDF RAG Semantic Search Service (PyMuPDF, ChromaDB, Gemini API)',
      'Automated Resume Chunking & Vector Retrieval Pipeline',
    ],
    suggestions: [
      'Include retrieval evaluation benchmarks (precision@k or recall@k) to quantify vector search quality.',
      'Highlight experience building multi-step agent or workflow orchestration pipelines.',
    ],
  },
]

export default function AiAnalysisShowcase() {
  const [activeId, setActiveId] = useState('backend')
  const active = SAMPLE_ANALYSES.find((item) => item.id === activeId) || SAMPLE_ANALYSES[0]

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-slate-200 bg-slate-50">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Sample Compatibility Report</h3>
          <p className="text-xs text-slate-500">Illustrative RAG analysis grounded in retrieved resume chunks</p>
        </div>
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
          {SAMPLE_ANALYSES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeId === item.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.tab}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6">
        {/* Score & Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 flex items-center gap-4">
            <div className="h-20 w-20 shrink-0 rounded-full border-4 border-blue-600 bg-blue-50 flex flex-col items-center justify-center">
              <span className="text-xl font-extrabold text-slate-900">{active.overallScore}%</span>
              <span className="text-[10px] font-semibold text-blue-700">Match</span>
            </div>
            <div>
              <p className="text-base font-bold text-slate-900">{active.jobTitle}</p>
              <p className="text-xs text-slate-500 mt-0.5">{active.company}</p>
              <p className="text-[11px] text-slate-500 mt-1">Deterministic 60 / 20 / 10 / 10 weighting</p>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {active.breakdown.map((b) => (
              <div key={b.label} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">{b.label}</p>
                <p className="mt-1 text-base font-bold text-slate-900">{b.score}/100</p>
                <div className="mt-2 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full rounded-full bg-blue-600" style={{ width: `${b.score}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills & Projects */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-xl border border-slate-200 p-4 space-y-4">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5 mb-2.5">
                <CheckCircle2 className="w-4 h-4" /> Matching Skills
              </h4>
              <div className="flex flex-wrap gap-2">
                {active.matchingSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-medium text-emerald-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-rose-700 flex items-center gap-1.5 mb-2.5">
                <XCircle className="w-4 h-4" /> Missing Skills
              </h4>
              <div className="flex flex-wrap gap-2">
                {active.missingSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md bg-rose-50 border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-4">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 mb-2">
                <FolderGit2 className="w-4 h-4 text-blue-600" /> Relevant Projects
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {active.relevantProjects.map((proj) => (
                  <li key={proj} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-600 shrink-0" />
                    <span>{proj}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 mb-2">
                <Lightbulb className="w-4 h-4 text-blue-600" /> Improvement Suggestions
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {active.suggestions.map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-slate-400 shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

