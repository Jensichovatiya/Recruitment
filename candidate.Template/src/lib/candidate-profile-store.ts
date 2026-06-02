import { useSyncExternalStore } from 'react'

export interface Experience { id: string; role: string; company: string; from: string; to: string; current?: boolean; desc?: string }
export interface Education { id: string; degree: string; school: string; field?: string; from: string; to: string; current?: boolean; grade?: string; desc?: string }
export interface Project { id: string; title: string; tech: string; link?: string; completedOn?: string; desc?: string }
export interface Certificate { id: string; name: string; issuer: string; date: string }

export interface CandidateProfile {
  // Identity
  username: string
  firstName: string
  lastName: string
  email: string
  phone: string
  location: string
  dob: string
  headline: string
  about: string
  // Social
  website: string
  linkedin: string
  github: string
  portfolio: string
  // Collections
  experience: Experience[]
  education: Education[]
  projects: Project[]
  skills: string[]
  languages: string[]
  certificates: Certificate[]
}

const STORAGE_KEY = 'candidate-profile-v1'

const DEFAULT_PROFILE: CandidateProfile = {
  username: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  location: '',
  dob: '',
  headline: '',
  about: '',
  website: '',
  linkedin: '',
  github: '',
  portfolio: '',
  experience: [],
  education: [],
  projects: [],
  skills: [],
  languages: [],
  certificates: [],
}

function load(): CandidateProfile {
  if (typeof window === 'undefined') return DEFAULT_PROFILE
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PROFILE
    const parsed = JSON.parse(raw) as Partial<CandidateProfile>
    return { ...DEFAULT_PROFILE, ...parsed }
  } catch {
    return DEFAULT_PROFILE
  }
}

function persist(p: CandidateProfile) {
  if (typeof window === 'undefined') return
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p)) } catch {}
}

let snapshot: CandidateProfile = load()
const listeners = new Set<() => void>()

function emit() { listeners.forEach((fn) => fn()) }

function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function getSnapshot() { return snapshot }
function getServerSnapshot() { return DEFAULT_PROFILE }

export function useCandidateProfile(): CandidateProfile {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function setCandidateProfile(
  updater: Partial<CandidateProfile> | ((prev: CandidateProfile) => CandidateProfile)
) {
  snapshot = typeof updater === 'function' ? updater(snapshot) : { ...snapshot, ...updater }
  persist(snapshot)
  emit()
}

export function resetCandidateProfile() {
  snapshot = { ...DEFAULT_PROFILE }
  persist(snapshot)
  emit()
}

// Convenience helpers used by both Profile and Resume pages
export function upsertExperience(e: Experience) {
  setCandidateProfile((p) => ({
    ...p,
    experience: p.experience.some((x) => x.id === e.id)
      ? p.experience.map((x) => (x.id === e.id ? e : x))
      : [...p.experience, e],
  }))
}
export function removeExperience(id: string) {
  setCandidateProfile((p) => ({ ...p, experience: p.experience.filter((x) => x.id !== id) }))
}
export function upsertEducation(d: Education) {
  setCandidateProfile((p) => ({
    ...p,
    education: p.education.some((x) => x.id === d.id)
      ? p.education.map((x) => (x.id === d.id ? d : x))
      : [...p.education, d],
  }))
}
export function removeEducation(id: string) {
  setCandidateProfile((p) => ({ ...p, education: p.education.filter((x) => x.id !== id) }))
}
export function upsertProject(pr: Project) {
  setCandidateProfile((p) => ({
    ...p,
    projects: p.projects.some((x) => x.id === pr.id)
      ? p.projects.map((x) => (x.id === pr.id ? pr : x))
      : [...p.projects, pr],
  }))
}
export function removeProject(id: string) {
  setCandidateProfile((p) => ({ ...p, projects: p.projects.filter((x) => x.id !== id) }))
}
export function setSkills(skills: string[]) {
  setCandidateProfile({ skills })
}
export function setLanguages(languages: string[]) {
  setCandidateProfile({ languages })
}

export function getProfileCompleteness(p: CandidateProfile): {
  score: number
  checklist: { key: string; label: string; done: boolean }[]
} {
  const checklist = [
    { key: 'name', label: 'Name & email', done: !!(p.firstName && p.email) },
    { key: 'headline', label: 'Headline', done: p.headline.trim().length > 0 },
    { key: 'about', label: 'About / Summary', done: p.about.trim().length >= 50 },
    { key: 'experience', label: 'At least one experience', done: p.experience.length > 0 },
    { key: 'education', label: 'At least one education', done: p.education.length > 0 },
    { key: 'projects', label: 'At least one project', done: p.projects.length > 0 },
    { key: 'skills', label: '3+ skills', done: p.skills.length >= 3 },
    { key: 'social', label: 'A social link', done: !!(p.linkedin || p.github || p.website) },
  ]
  const done = checklist.filter((c) => c.done).length
  return { score: Math.round((done / checklist.length) * 100), checklist }
}

