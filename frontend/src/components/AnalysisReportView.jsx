import {
  AlertTriangle,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  FileSearch,
  FolderGit2,
  Info,
  Lightbulb,
  Sparkles,
  XCircle,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import ScoreGauge from './ScoreGauge'
import { formatDateTime } from '../utils/formatters'

function asArray(val) {
  return Array.isArray(val) ? val : []
}

export default function AnalysisReportView({ analysis }) {
  if (!analysis) return null

  const chartData = [
    { name: 'Skills (60%)', score: analysis.skillsScore ?? 0, fill: '#4f46e5' },
    { name: 'Experience (20%)', score: analysis.experienceScore ?? 0, fill: '#2563eb' },
    { name: 'Education (10%)', score: analysis.educationScore ?? 0, fill: '#0ea5e9' },
    { name: 'Projects (10%)', score: analysis.projectsScore ?? 0, fill: '#10b981' },
  ]

  const matchingSkills = asArray(analysis.matchingSkills)
  const partialSkills = asArray(analysis.partialSkills)
  const missingSkills = asArray(analysis.missingSkills)
  const relevantExperience = asArray(analysis.relevantExperience)
  const strengths = asArray(analysis.strengths)
  const improvements = asArray(analysis.areasForImprovement)
  const suggestions = asArray(analysis.actionableSuggestions)
  const unavailableInfo = asArray(analysis.unavailableInformation)
  const evidence = asArray(analysis.supportingEvidence)

  const education = analysis.educationRelevance || {}
  const projects = analysis.projectRelevance || {}

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Score & Breakdown */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <ScoreGauge score={analysis.overallScore} size="lg" label="Overall Match" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">{analysis.jobTitle}</h2>
                {analysis.cached && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 border border-indigo-200">
                    <Sparkles className="w-3 h-3" /> Cached Result
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-600 mt-0.5">
                {analysis.companyName} • Resume: <span className="font-medium text-slate-800">{analysis.resumeTitle}</span> (v{analysis.resumeVersion})
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Model: {analysis.llmModel || 'Gemini'} • Analyzed {formatDateTime(analysis.createdAt)}
              </p>
              {analysis.summary && (
                <p className="mt-3 text-sm text-slate-700 leading-relaxed max-w-2xl">{analysis.summary}</p>
              )}
            </div>
          </div>

          <div className="w-full lg:w-80 h-48 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 16, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={105} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [`${v}/100`, 'Score']} />
                <Bar dataKey="score" radius={[0, 6, 6, 0]}>
                  {chartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {analysis.scoreExplanation && (
          <div className="mt-5 rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-700 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-900">Transparent Score Calculation: </span>
              {analysis.scoreExplanation}
            </div>
          </div>
        )}
      </div>

      {/* Unavailable Information Warning if any */}
      {unavailableInfo.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-amber-900">Unavailable Resume Evidence</h3>
              <p className="text-xs text-amber-800 mt-0.5">
                The following items were not present in the top retrieved resume chunks and were not guessed:
              </p>
              <ul className="mt-2 list-disc list-inside text-xs text-amber-900 space-y-1">
                {unavailableInfo.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Skills Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <h3 className="font-semibold text-slate-900">Matching Skills ({matchingSkills.length})</h3>
          </div>
          {matchingSkills.length === 0 ? (
            <p className="text-sm text-slate-400">No direct matching skills evidenced.</p>
          ) : (
            <div className="space-y-2.5">
              {matchingSkills.map((item, idx) => (
                <div key={idx} className="rounded-xl bg-emerald-50/60 border border-emerald-100 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-emerald-900">{item.skill}</span>
                    {item.page_number != null && (
                      <span className="text-[11px] font-medium text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                        Page {item.page_number}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-emerald-800 mt-1">{item.evidence}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h3 className="font-semibold text-slate-900">Partial Matches ({partialSkills.length})</h3>
          </div>
          {partialSkills.length === 0 ? (
            <p className="text-sm text-slate-400">No partial skill matches identified.</p>
          ) : (
            <div className="space-y-2.5">
              {partialSkills.map((item, idx) => (
                <div key={idx} className="rounded-xl bg-amber-50/60 border border-amber-100 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-amber-900">{item.skill}</span>
                    <span className="text-[11px] font-medium text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                      via {item.matched_with}
                    </span>
                  </div>
                  <p className="text-xs text-amber-800 mt-1">{item.reason}</p>
                  <p className="text-[11px] text-amber-700 mt-1 italic">"{item.evidence}"</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <XCircle className="w-5 h-5 text-rose-500" />
            <h3 className="font-semibold text-slate-900">Missing Required Skills ({missingSkills.length})</h3>
          </div>
          {missingSkills.length === 0 ? (
            <p className="text-sm text-emerald-600 font-medium">All required skills were evidenced!</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {missingSkills.map((skill, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center rounded-lg bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-800"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Experience, Education, Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Briefcase className="w-5 h-5 text-indigo-600" />
            <h3 className="font-semibold text-slate-900">Relevant Experience</h3>
          </div>
          {relevantExperience.length === 0 ? (
            <p className="text-sm text-slate-500">No directly matching work experience found in retrieved chunks.</p>
          ) : (
            <div className="space-y-3">
              {relevantExperience.map((exp, idx) => (
                <div key={idx} className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <p className="text-sm font-semibold text-slate-900">{exp.role_or_area}</p>
                  <p className="text-xs text-indigo-600 font-medium">{exp.duration_or_detail}</p>
                  <p className="text-xs text-slate-600 mt-1">{exp.relevance}</p>
                  <p className="text-[11px] text-slate-500 mt-1.5 border-l-2 border-indigo-300 pl-2">
                    {exp.evidence}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-slate-900">Education Relevance</h3>
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              {education.status || 'UNAVAILABLE'}
            </span>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{education.details || 'Unavailable in retrieved chunks.'}</p>
          {education.evidence && (
            <p className="mt-3 text-xs text-slate-500 border-l-2 border-blue-300 pl-2.5">{education.evidence}</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <FolderGit2 className="w-5 h-5 text-emerald-600" />
              <h3 className="font-semibold text-slate-900">Project Relevance</h3>
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {projects.status || 'UNAVAILABLE'}
            </span>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{projects.details || 'Unavailable in retrieved chunks.'}</p>
          {asArray(projects.projects).length > 0 && (
            <div className="mt-3 space-y-2">
              {projects.projects.map((p, idx) => (
                <div key={idx} className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
                  <p className="text-xs font-semibold text-slate-900">{p.name}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{p.relevance}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Strengths, Improvements, Suggestions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Award className="w-5 h-5 text-emerald-600" />
            <h3 className="font-semibold text-slate-900">Resume Strengths</h3>
          </div>
          <ul className="space-y-2 text-sm text-slate-700">
            {strengths.length === 0 ? <li className="text-slate-400">None listed.</li> : strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h3 className="font-semibold text-slate-900">Areas for Improvement</h3>
          </div>
          <ul className="space-y-2 text-sm text-slate-700">
            {improvements.length === 0 ? <li className="text-slate-400">None listed.</li> : improvements.map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="w-5 h-5 text-indigo-600" />
            <h3 className="font-semibold text-slate-900">Actionable Suggestions</h3>
          </div>
          <ul className="space-y-2 text-sm text-slate-700">
            {suggestions.length === 0 ? <li className="text-slate-400">None listed.</li> : suggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-indigo-500 shrink-0" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Supporting Retrieved RAG Evidence Chunks */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FileSearch className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="font-semibold text-slate-900">Supporting Resume Evidence (Top {evidence.length} ChromaDB Chunks)</h3>
              <p className="text-xs text-slate-500">Semantic chunks retrieved using the job description as query</p>
            </div>
          </div>
        </div>
        <div className="space-y-3">
          {evidence.map((chunk, idx) => (
            <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md">
                    Chunk #{chunk.chunk_index}
                  </span>
                  <span className="text-xs font-medium text-slate-600">Page {chunk.page_number}</span>
                </div>
                <span className="text-xs font-semibold text-emerald-700">
                  Similarity: {((chunk.similarity_score || 0) * 100).toFixed(1)}%
                </span>
              </div>
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{chunk.text}</p>
            </div>
          ))}
        </div>
      </div>

      {analysis.disclaimer && (
        <p className="text-xs text-slate-400 text-center">{analysis.disclaimer}</p>
      )}
    </div>
  )
}
