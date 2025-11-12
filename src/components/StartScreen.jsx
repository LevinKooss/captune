export default function StartScreen(props) {
    return (
      <div className ='start-screen'>
        <h1 className='fade-in delay-0'>Welcome to Captune</h1>
        <p className='fade-in delay-1'>AI-powered captions that sound human.</p>
        <button className='fade-in delay-2' onClick={props.goToForm}>Let's create</button>
      </div>
      )
}