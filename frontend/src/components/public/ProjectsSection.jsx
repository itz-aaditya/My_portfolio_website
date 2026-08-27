import { ExternalLink, FolderGit2, Code2, Star } from 'lucide-react'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'
import Highlight from './Highlight'

export default function ProjectsSection({ projects }) {
  return (
    <section id="projects" className="relative scroll-mt-20 border-t border-border/80 px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            eyebrow="Selected Work"
            title="Projects"
            description={
              <>
                A few things I've built recently — from <Highlight>full-stack apps</Highlight> to{' '}
                <Highlight>open-source tools</Highlight>.
              </>
            }
          />
        </Reveal>

        {!projects?.length ? (
          <Reveal
            delay={100}
            className="mx-auto mt-12 flex max-w-md flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-14 text-muted"
          >
            <FolderGit2 className="h-8 w-8" />
            <p className="text-sm">Projects will be showcased here once added in the admin dashboard.</p>
          </Reveal>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, i) => (
              <Reveal key={project._id} delay={i * 80}>
                <div
                  className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-surface/40 transition duration-300 hover:-translate-y-1 ${
                    project.featured ? 'border-accent/40' : 'border-border hover:border-accent/50'
                  }`}
                >
                  {project.featured && (
                    <span className="absolute right-4 top-4 z-10 inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-background">
                      <Star className="h-3 w-3 fill-current" /> Featured
                    </span>
                  )}

                  {project.image ? (
                    <img
                      src={project.image}
                      alt={project.title}
                      className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-44 w-full items-center justify-center bg-surface text-border">
                      <FolderGit2 className="h-8 w-8" />
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display font-semibold text-foreground">{project.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{project.description}</p>

                    {project.techStack?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {project.techStack.map((tech) => (
                          <span
                            key={tech}
                            className="font-mono rounded-full bg-border px-2.5 py-1 text-xs text-muted"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                    {(project.liveUrl || project.githubUrl) && (
                      <div className="mt-5 flex gap-4 border-t border-border pt-4">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent/70"
                          >
                            <ExternalLink className="h-3.5 w-3.5" /> Live Demo
                          </a>
                        )}
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent/70"
                          >
                            <Code2 className="h-3.5 w-3.5" /> Source
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
