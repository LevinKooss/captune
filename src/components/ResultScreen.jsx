export default function ResultScreen(props) {
  return (
    <div className="result-screen">
      <h2>Your Generated Captions:</h2>
      <div className='btn-container'>
      <button type="button" onClick={props.onBack}>
        New Request
      </button>

      <button type="button" onClick={props.onRegenerateAll}>
        Regenerate All
      </button>

      <button
        type="button"
        onClick={props.onCopyAll}
        disabled={props.disabledCopyAll}
      >
        Copy All
      </button>
      </div>
      {props.statusMsg && (
        <div className="toast show" role="status" aria-live="polite" aria-atomic="true">
          {props.statusMsg}
        </div>
      )}

      {props.captions.length === 0 ? (
        <p>No captions yet. Try “Regenerate” or go back.</p>
      ) : (
        <ul aria-live="polite">
          {props.captions.map((it, i) => {
            const refId = it.id ?? i
            const isBusy = props.regeneratingId === it.id
            const isCopied = props.copiedId === refId

            return (
              <li
                key={it.id ?? `row-${i}`}
                aria-busy={isBusy}
                className="result-item"
              >
                <div className="content">
                  <p className="caption">{it.caption}</p>

                  <small className="hashtags">
                    {Array.isArray(it.hashtags)
                      ? it.hashtags.map(h => (h?.startsWith('#') ? h : `#${h}`)).join(' ')
                      : ''}
                  </small>
                </div>

                <div className="actions">
                  <button
                    type="button"
                    onClick={() => props.onRegenerateOne(it.id)}
                    disabled={!it.id || isBusy}
                    aria-disabled={!it.id || isBusy}
                  >
                    <span>{isBusy ? 'Refreshing…' : 'Regenerate'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => props.onCopyCaption(it.caption, refId)}
                  >
                    <span>{isCopied ? 'Copied!' : 'Copy'}</span>
                  </button>

                  <button
                    type="button"
                    aria-label="Delete this caption"
                    onClick={() => props.onDeleteCaption(it.id)}
                    disabled={!it.id}
                  >
                    <span>Delete</span>
                  </button>
                </div>
              </li>

            )
          })}
        </ul>
      )}
    </div>
  )
}
