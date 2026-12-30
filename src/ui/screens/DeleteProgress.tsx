import { useRef } from "react"
import { deleteProgress } from "../../utils/deleteProgress"

function DeleteProgress() {
    const dialogRef = useRef<HTMLDialogElement>(null)

    return (
        <>
            <button
                className="delete-progress__button delete-progress__button--danger"
                type="button"
                onClick={() => dialogRef.current?.showModal()}
            >
                Delete progress
            </button>

            <dialog ref={dialogRef} className="delete-progress" aria-labelledby="delete-progress-title">
                <h2 className="delete-progress__title" id="delete-progress-title">Are you sure?</h2>

                <p className="delete-progress__text">
                    This deletes all your progress and all minigame highscores. You can't undo this.
                </p>

                <div className="delete-progress__actions">
                    <button className="delete-progress__button" type="button" onClick={() => dialogRef.current?.close()}>
                        Cancel
                    </button>
                    <button className="delete-progress__button delete-progress__button--danger" type="button" onClick={deleteProgress}>
                        Delete
                    </button>
                </div>
            </dialog>
        </>
    )
}

export default DeleteProgress
