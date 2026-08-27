import { useEffect, useState } from 'react'
import { ExternalLink, Code2, Loader2, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from '../../services/projectsService'
import ProjectForm from '../../components/admin/ProjectForm'
import SectionToggle from '../../components/admin/SectionToggle'

export default function ProjectsAdminPage() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState(null) // null | 'create' | projectId being edited

  const load = () => getProjects().then(setProjects)

  useEffect(() => {
    load().finally(() => setLoading(false))
  }, [])

  const handleCreate = async (payload) => {
    await createProject(payload)
    setMode(null)
    await load()
  }

  const handleUpdate = async (id, payload) => {
    await updateProject(id, payload)
    setMode(null)
    await load()
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return
    await deleteProject(id)
    await load()
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    )
  }

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Projects</h1>
          <p className="mt-1 text-muted">Your featured project showcase.</p>
        </div>
        <div className="flex items-center gap-3">
          <SectionToggle section="projects" />
          {mode === null && (
            <button
              type="button"
              onClick={() => setMode('create')}
              className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent/90"
            >
              <Plus className="h-4 w-4" /> Add Project
            </button>
          )}
        </div>
      </div>

      {mode === 'create' && (
        <div className="mt-6">
          <ProjectForm onSubmit={handleCreate} onCancel={() => setMode(null)} submitLabel="Create" />
        </div>
      )}

      <div className="mt-6 space-y-4">
        {projects.map((project) =>
          mode === project._id ? (
            <ProjectForm
              key={project._id}
              initialValues={project}
              onSubmit={(payload) => handleUpdate(project._id, payload)}
              onCancel={() => setMode(null)}
              submitLabel="Update"
            />
          ) : (
            <div
              key={project._id}
              className="flex items-start gap-4 rounded-xl border border-border bg-surface/60 p-5"
            >
              {project.image ? (
                <img
                  src={project.image}
                  alt={project.title}
                  className="h-16 w-16 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-border text-muted">
                  <Code2 className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-foreground">{project.title}</p>
                  {project.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">
                      <Star className="h-3 w-3 fill-current" /> Featured
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-muted">{project.description}</p>
                {project.techStack?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span key={tech} className="font-mono rounded-full bg-border px-2 py-0.5 text-xs text-muted">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
                <div className="mt-2 flex gap-3">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-accent hover:text-accent/70"
                    >
                      <ExternalLink className="h-3 w-3" /> Live
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-accent hover:text-accent/70"
                    >
                      <Code2 className="h-3 w-3" /> Code
                    </a>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => setMode(project._id)}
                  className="rounded-lg p-2 text-muted hover:bg-border hover:text-foreground"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(project._id)}
                  className="rounded-lg p-2 text-muted hover:bg-border hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          )
        )}

        {projects.length === 0 && mode !== 'create' && (
          <p className="text-muted">No projects yet.</p>
        )}
      </div>
    </div>
  )
}
