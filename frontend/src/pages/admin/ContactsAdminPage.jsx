import { useEffect, useState } from 'react'
import { Loader2, Mail, MailOpen, Trash2 } from 'lucide-react'
import { getContacts, markContactRead, deleteContact } from '../../services/contactService'

export default function ContactsAdminPage() {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all | unread

  const load = () => getContacts().then(setContacts)

  useEffect(() => {
    load().finally(() => setLoading(false))
  }, [])

  const handleToggleRead = async (contact) => {
    await markContactRead(contact._id, !contact.isRead)
    await load()
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this message?')) return
    await deleteContact(id)
    await load()
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    )
  }

  const visible = filter === 'unread' ? contacts.filter((c) => !c.isRead) : contacts
  const unreadCount = contacts.filter((c) => !c.isRead).length

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Contact Messages</h1>
          <p className="mt-1 text-muted">
            {unreadCount > 0 ? `${unreadCount} unread message${unreadCount === 1 ? '' : 's'}` : 'All caught up'}
          </p>
        </div>
        <div className="flex gap-1 rounded-lg border border-border p-1">
          {['all', 'unread'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize transition ${
                filter === f ? 'bg-accent text-background' : 'text-muted hover:text-background'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {visible.map((contact) => (
          <div
            key={contact._id}
            className={`rounded-xl border p-5 ${
              contact.isRead ? 'border-border bg-surface/40' : 'border-accent/40 bg-accent/5'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {!contact.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-accent" />}
                  <p className="font-semibold text-foreground">{contact.name}</p>
                  <span className="text-sm text-muted">{contact.email}</span>
                </div>
                {contact.subject && (
                  <p className="mt-1 text-sm font-medium text-foreground">{contact.subject}</p>
                )}
                {contact.phone && <p className="mt-1 text-xs text-muted">{contact.phone}</p>}
              </div>
              <p className="font-mono shrink-0 text-xs text-muted">
                {new Date(contact.createdAt).toLocaleDateString()}
              </p>
            </div>

            <p className="mt-3 whitespace-pre-line text-sm text-foreground">{contact.message}</p>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => handleToggleRead(contact)}
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-muted hover:bg-border hover:text-foreground"
              >
                {contact.isRead ? <Mail className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                Mark as {contact.isRead ? 'unread' : 'read'}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(contact._id)}
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-muted hover:bg-border hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}

        {visible.length === 0 && (
          <p className="text-muted">
            {filter === 'unread' ? 'No unread messages.' : 'No messages yet.'}
          </p>
        )}
      </div>
    </div>
  )
}
