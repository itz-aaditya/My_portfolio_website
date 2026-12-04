import { Fragment } from 'react'
import { isMe } from '../../utils/publications'

// "A, B, **You**, D" — your name in bold, as in an academic CV.
export default function AuthorList({ authors = [], className = '' }) {
  return (
    <p className={className}>
      {authors.map((name, i) => (
        <Fragment key={`${name}-${i}`}>
          {i > 0 && ', '}
          {isMe(name) ? <strong className="font-semibold text-foreground">{name}</strong> : name}
        </Fragment>
      ))}
    </p>
  )
}
