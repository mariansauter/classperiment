import React from "react"

// Brand wordmark. "Classperiment" is a coined single word, so it is set as one
// semibold unit; splitting weights (as the former "Cognimize Classroom" lockup
// did) would invite reading it as two words.
export const Wordmark = ({ className = "" }: { className?: string }) => {
    return (
        <span className={`font-display font-semibold tracking-tight ${className}`}>
            Classperiment
        </span>
    )
}
