import { useEffect, useState } from 'react'
import { Loader2, Plus, Save, Trash2 } from 'lucide-react'
import { getAbout, saveAbout } from '../../services/aboutService'
import ImageUploader from '../../components/admin/ImageUploader'
import IconPicker from '../../components/admin/IconPicker'
import TagInput from '../../components/admin/TagInput'
import SectionToggle from '../../components/admin/SectionToggle'
import BrandIcon from '../../components/public/BrandIcon'
import { SKILL_TAG_SUGGESTIONS } from '../../utils/tagSuggestions'

const SOCIAL_PLATFORMS = ['facebook', 'linkedin', 'twitter', 'github', 'instagram', 'youtube']

const emptyForm = {
  name: '',
  title: '',
  bio: '',
  profileImage: '',
  tags: [],
  infoCards: [],
  resumeUrl: '',
  socialLinks: { facebook: '', linkedin: '', twitter: '', github: '', instagram: '', youtube: '' },
  stats: [],
}

export default function AboutAdminPage() {
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null) // { type: 'success' | 'error', text }

  useEffect(() => {
    getAbout()
      .then((about) => {
        if (about) setForm({ ...emptyForm, ...about })
      })
      .finally(() => setLoading(false))
  }, [])

  const updateField = (field, value) => setForm((f) => ({ ...f, [field]: value }))

  const updateSocialLink = (platform, value) =>
    setForm((f) => ({ ...f, socialLinks: { ...f.socialLinks, [platform]: value } }))

  const updateStat = (index, field, value) => {
    setForm((f) => {
      const stats = [...f.stats]
      stats[index] = { ...stats[index], [field]: value }
      return { ...f, stats }
    })
  }
  const addStat = () => setForm((f) => ({ ...f, stats: [...f.stats, { label: '', value: '' }] }))
  const removeStat = (index) =>
    setForm((f) => ({ ...f, stats: f.stats.filter((_, i) => i !== index) }))

  const updateInfoCard = (index, field, value) => {
    setForm((f) => {
      const infoCards = [...f.infoCards]
      infoCards[index] = { ...infoCards[index], [field]: value }
      return { ...f, infoCards }
    })
  }
  const addInfoCard = () =>
    setForm((f) => ({ ...f, infoCards: [...f.infoCards, { label: '', value: '', icon: '' }] }))
  const removeInfoCard = (index) =>
    setForm((f) => ({ ...f, infoCards: f.infoCards.filter((_, i) => i !== index) }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      const stats = form.stats.filter((s) => s.label && s.value)
      const infoCards = form.infoCards.filter((c) => c.label && c.value)
      const saved = await saveAbout({ ...form, stats, infoCards })
      setForm({ ...emptyForm, ...saved })
      setMessage({ type: 'success', text: 'About section saved.' })
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to save' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">About</h1>
          <p className="mt-1 text-muted">This powers the about section on your site.</p>
        </div>
        <SectionToggle section="about" />
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <ImageUploader
          label="Profile Image"
          value={form.profileImage}
          onChange={(url) => updateField('profileImage', url)}
          folder="my-cms-portfolio/about"
        />

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Title</label>
          <input
            required
            value={form.title}
            onChange={(e) => updateField('title', e.target.value)}
            placeholder="e.g. Full-Stack Developer"
            className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Bio</label>
          <textarea
            required
            rows={5}
            value={form.bio}
            onChange={(e) => updateField('bio', e.target.value)}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            Tags <span className="text-muted">(skills / expertise)</span>
          </label>
          <TagInput
            value={form.tags}
            onChange={(tags) => updateField('tags', tags)}
            suggestions={SKILL_TAG_SUGGESTIONS}
            placeholder="Add a tag and press Enter"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            Resume / CV URL <span className="text-muted">(optional)</span>
          </label>
          <input
            type="url"
            value={form.resumeUrl}
            onChange={(e) => updateField('resumeUrl', e.target.value)}
            placeholder="https://example.com/resume.pdf"
            className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            Social Links <span className="text-muted">(optional, shown in the footer)</span>
          </label>
          <div className="space-y-2">
            {SOCIAL_PLATFORMS.map((platform) => (
              <div key={platform} className="flex items-center gap-2">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-border text-muted">
                  <BrandIcon platform={platform} className="h-4 w-4" />
                </span>
                <input
                  type="url"
                  value={form.socialLinks[platform]}
                  onChange={(e) => updateSocialLink(platform, e.target.value)}
                  placeholder={`https://${platform}.com/you`}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="block text-sm font-medium text-foreground">
              Info Cards <span className="text-muted">(e.g. Education, Company, Location)</span>
            </label>
            <button
              type="button"
              onClick={addInfoCard}
              className="flex items-center gap-1 text-xs font-medium text-accent hover:text-accent/70"
            >
              <Plus className="h-3.5 w-3.5" /> Add card
            </button>
          </div>

          <div className="space-y-3">
            {form.infoCards.map((card, i) => (
              <div key={i} className="space-y-2 rounded-lg border border-border p-3">
                <div className="flex items-start gap-2">
                  <div className="grid flex-1 gap-2 sm:grid-cols-2">
                    <input
                      value={card.label}
                      onChange={(e) => updateInfoCard(i, 'label', e.target.value)}
                      placeholder="Label (e.g. Location)"
                      className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
                    />
                    <input
                      value={card.value}
                      onChange={(e) => updateInfoCard(i, 'value', e.target.value)}
                      placeholder="Value (e.g. Kathmandu, Nepal)"
                      className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeInfoCard(i)}
                    className="shrink-0 rounded-lg p-2 text-muted hover:bg-border hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <IconPicker value={card.icon} onChange={(v) => updateInfoCard(i, 'icon', v)} />
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="block text-sm font-medium text-foreground">Stats</label>
            <button
              type="button"
              onClick={addStat}
              className="flex items-center gap-1 text-xs font-medium text-accent hover:text-accent/70"
            >
              <Plus className="h-3.5 w-3.5" /> Add stat
            </button>
          </div>

          <div className="space-y-2">
            {form.stats.map((stat, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  value={stat.label}
                  onChange={(e) => updateStat(i, 'label', e.target.value)}
                  placeholder="Label (e.g. Years Experience)"
                  className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
                />
                <input
                  value={stat.value}
                  onChange={(e) => updateStat(i, 'value', e.target.value)}
                  placeholder="Value (e.g. 6+)"
                  className="w-32 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeStat(i)}
                  className="rounded-lg p-2 text-muted hover:bg-border hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">
            The first stat is also shown as the highlight badge on your profile photo.
          </p>
        </div>

        {message && (
          <p
            className={`rounded-lg px-3 py-2 text-sm ${
              message.type === 'success'
                ? 'bg-emerald-500/10 text-emerald-600'
                : 'bg-rose-500/10 text-rose-600'
            }`}
          >
            {message.text}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-background transition hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Changes
        </button>
      </form>
    </div>
  )
}
