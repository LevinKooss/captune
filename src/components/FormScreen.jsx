export default function FormScreen(props) {
    return (
    <div className='form-screen'>
        <h2>Choose the Platform you want a caption for:</h2>
        <div className='platform-buttons' role="radiogroup" aria-label="Platform">
          <button
            role="radio"
            aria-checked={props.platform === 'instagram'}
            className={props.platform === 'instagram' ? 'active' : ''}
            onClick={() => props.onPlatformChange('instagram')}
            type="button"
          >
            Instagram
          </button>
          <button
            role="radio"
            aria-checked={props.platform === 'tiktok'}
            className={props.platform === 'tiktok' ? 'active' : ''}
            onClick={() => props.onPlatformChange('tiktok')}
            type="button"
          >
            TikTok
          </button>
          <button
            role="radio"
            aria-checked={props.platform === 'linkedin'}
            className={props.platform === 'linkedin' ? 'active' : ''}
            onClick={() => props.onPlatformChange('linkedin')}
            type="button"
          >
            LinkedIn
          </button>
        </div>
        <div className='socials'>
          <h3>Describe what you would like to post</h3>
        </div>
          <label htmlFor="post-desc"></label>
          <textarea
            id="post-desc"
            placeholder="Describe your content: topic, mood, audience…"
            value={props.description}
            onChange={(e) => {
              props.onDescriptionChange(e.target.value);
              props.autoGrow(e);
            }}
            className="description-input"
          />
          <button
            className='generate-btn'
            disabled={!props.description.trim() || props.isLoading}
            aria-busy={props.isLoading}
            onClick={props.onSubmit}
          >
            {props.isLoading ? 'Generating…' : 'Generate Caption'}
          </button>
        </div>
    )
}