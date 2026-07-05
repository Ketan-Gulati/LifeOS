'use client'

import * as React from 'react'
import { Plus, FolderOpen, Archive } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProjectCard } from '@/components/productivity/ProjectCard'
import { ProjectFormDialog } from '@/components/productivity/ProjectFormDialog'
import { EmptyState } from '@/components/dashboard/EmptyState'
import { cn } from '@/lib/utils'

const mockLifeAreas = [
  { id: 'la1', name: 'Work' },
  { id: 'la2', name: 'Health' },
  { id: 'la3', name: 'Personal' },
]

const initialProjects = [
  {
    id: 'p1',
    name: 'LifeOS Launch MVP',
    description: 'Scaffold next app router, themes config, auth wrappers, and core productivity task modules.',
    status: 'in_progress',
    life_area_id: 'la1',
    color: '#3b82f6',
    icon: 'Briefcase',
    due_date: '2026-07-31',
    is_archived: false,
    tasks: [
      { id: 't1', title: 'Task 1', completed: true },
      { id: 't2', title: 'Task 2', completed: false },
      { id: 't3', title: 'Task 3', completed: false },
    ],
  },
  {
    id: 'p2',
    name: 'Health & Wellness Optimization',
    description: 'Track sleep, water intakes, cardio routines, and daily meditation behaviors.',
    status: 'completed',
    life_area_id: 'la2',
    color: '#10b981',
    icon: 'Dumbbell',
    due_date: '2026-07-15',
    is_archived: false,
    tasks: [
      { id: 't4', title: 'Task 4', completed: true },
    ],
  },
  {
    id: 'p3',
    name: 'Archived Design Guidelines',
    description: 'Historical design assets and research document notes.',
    status: 'on_hold',
    life_area_id: 'la3',
    color: '#8b5cf6',
    icon: 'BookOpen',
    due_date: '2026-06-01',
    is_archived: true,
    tasks: [],
  },
]

export default function ProjectsPage() {
  const [projects, setProjects] = React.useState<any[]>(initialProjects)
  const [activeTab, setActiveTab] = React.useState<'active' | 'archived'>('active')
  
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingProject, setEditingProject] = React.useState<any | null>(null)

  const handleCreateOrUpdateProject = (data: any) => {
    if (data.id) {
      setProjects((prev) => prev.map((p) => (p.id === data.id ? { ...p, ...data } : p)))
    } else {
      setProjects((prev) => [
        ...prev,
        {
          ...data,
          id: crypto.randomUUID(),
          is_archived: false,
          tasks: [],
        },
      ])
    }
    setEditingProject(null)
  }

  const handleEditClick = (project: any) => {
    setEditingProject(project)
    setIsFormOpen(true)
  }

  const handleDeleteClick = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id))
  }

  const handleArchiveClick = (id: string) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, is_archived: !p.is_archived } : p))
    )
  }

  const filteredProjects = React.useMemo(() => {
    return projects.filter((p) => (activeTab === 'archived' ? p.is_archived : !p.is_archived))
  }, [projects, activeTab])

  return (
    <div className="space-y-6 w-full animate-in fade-in slide-in-from-bottom-2 duration-400">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text text-transparent">
            Projects
          </h2>
          <p className="text-[10px] text-muted-foreground">Manage and track progress across active and archived modules.</p>
        </div>
        <Button
          onClick={() => {
            setEditingProject(null)
            setIsFormOpen(true)
          }}
          className="gap-1.5 text-xs h-9 rounded-xl font-semibold cursor-pointer shrink-0 animate-in zoom-in-95 duration-200"
        >
          <Plus className="h-4 w-4" />
          <span>New Project</span>
        </Button>
      </div>

      {/* Toggle Tab Filters */}
      <div className="flex border-b border-border/20 pb-4 justify-between items-center">
        <div className="flex gap-1.5">
          <button
            onClick={() => setActiveTab('active')}
            className={cn(
              "px-3 py-1.5 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer",
              activeTab === 'active'
                ? "bg-primary/10 border-primary/20 text-primary"
                : "bg-secondary/20 border-border/30 text-muted-foreground hover:bg-secondary/40 hover:text-foreground"
            )}
          >
            Active Projects
          </button>
          <button
            onClick={() => setActiveTab('archived')}
            className={cn(
              "px-3 py-1.5 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer",
              activeTab === 'archived'
                ? "bg-primary/10 border-primary/20 text-primary"
                : "bg-secondary/20 border-border/30 text-muted-foreground hover:bg-secondary/40 hover:text-foreground"
            )}
          >
            Archived Projects
          </button>
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <EmptyState
          icon={activeTab === 'archived' ? Archive : FolderOpen}
          title={activeTab === 'archived' ? "No archived projects" : "No active projects"}
          description={
            activeTab === 'archived'
              ? "You haven't archived any projects yet."
              : "Create a new project to start tracking organized goals and tasks."
          }
          actionLabel={activeTab === 'active' ? "Create Project" : undefined}
          onAction={
            activeTab === 'active'
              ? () => {
                  setEditingProject(null)
                  setIsFormOpen(true)
                }
              : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
              onArchive={handleArchiveClick}
            />
          ))}
        </div>
      )}

      {/* Project Form Dialog */}
      <ProjectFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleCreateOrUpdateProject}
        initialData={editingProject}
        lifeAreas={mockLifeAreas}
      />
    </div>
  )
}
