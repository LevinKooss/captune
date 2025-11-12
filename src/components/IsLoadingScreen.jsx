import { useRef, useEffect } from 'react'
import Lottie from "lottie-react";
import loader from '../assets/Loader.json'

export default function IsLoadingScreen() {
    const lottieRef = useRef()

    useEffect(() => {
        lottieRef.current?.setSpeed(1.5)
    }, [])

    return (
        <div className='loading-screen' role='status' aria-live='polite' arira-busy='true'>
            <h2>Hold tight. Great captions take a few brain cycles…</h2>
            <Lottie
                className='loading-animation'
                animationData={loader}
                loop={true}
            />
        </div>
    )
}